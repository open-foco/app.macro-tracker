import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useRef,
} from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  AppSettings,
  DEFAULT_GOALS,
  DEFAULT_SETTINGS,
  DayLog,
  Food,
  FoodEntry,
  Goals,
  MealSection,
  SavedMeal,
  Macros,
  calculateMacros,
  createDefaultMeals,
  generateId,
  getTodayDate,
  sumMealsMacros,
} from './types';

// ============================================================
// Storage Keys
// ============================================================
const KEYS = {
  GOALS: 'macro_goals',
  TODAY: 'macro_today',
  HISTORY: 'macro_history',
  FAVORITES: 'macro_favorites',
  SAVED_MEALS: 'macro_saved_meals',
  SETTINGS: 'macro_settings',
  LAST_DATE: 'macro_last_date',
};

// ============================================================
// State
// ============================================================
interface MacroState {
  goals: Goals;
  today: DayLog;
  history: DayLog[];
  favorites: Food[];
  savedMeals: SavedMeal[];
  manualFoods: Food[];
  settings: AppSettings;
  isLoaded: boolean;
  // Undo stack for removed entries (last 5)
  undoStack: Array<{ mealId: string; entry: FoodEntry }>;
}

const initialState: MacroState = {
  goals: DEFAULT_GOALS,
  today: {
    date: getTodayDate(),
    meals: createDefaultMeals(),
    totalMacros: { calories: 0, protein: 0, carbs: 0, fat: 0 },
  },
  history: [],
  favorites: [],
  savedMeals: [],
  manualFoods: [],
  settings: DEFAULT_SETTINGS,
  isLoaded: false,
  undoStack: [],
};

// ============================================================
// Actions
// ============================================================
type Action =
  | { type: 'LOAD_STATE'; payload: Partial<MacroState> }
  | { type: 'SET_GOALS'; payload: Goals }
  | { type: 'SET_SETTINGS'; payload: AppSettings }
  | { type: 'ADD_FOOD_ENTRY'; payload: { mealId: string; entry: FoodEntry } }
  | { type: 'REMOVE_FOOD_ENTRY'; payload: { mealId: string; entryId: string } }
  | { type: 'ADD_MEAL_SECTION'; payload: { name: string } }
  | { type: 'RENAME_MEAL_SECTION'; payload: { mealId: string; name: string } }
  | { type: 'REMOVE_MEAL_SECTION'; payload: { mealId: string } }
  | { type: 'TOGGLE_FAVORITE'; payload: Food }
  | { type: 'ADD_SAVED_MEAL'; payload: SavedMeal }
  | { type: 'REMOVE_SAVED_MEAL'; payload: string }
  | { type: 'APPLY_SAVED_MEAL'; payload: { mealId: string; savedMealId: string } }
  | { type: 'COPY_PREVIOUS_DAY' }
  | { type: 'RESET_TODAY'; payload?: { keepMeals?: boolean } }
  | { type: 'MARK_DAY_MANUAL'; payload: { date: string; onDiet: boolean } }
  | { type: 'ARCHIVE_TODAY' }
  | { type: 'UNDO_REMOVE_ENTRY' }
  | { type: 'CLEAR_UNDO_STACK' }
  | { type: 'ADD_MANUAL_FOOD'; payload: Food }
  | { type: 'REMOVE_MANUAL_FOOD'; payload: string };

function recalcToday(today: DayLog): DayLog {
  return { ...today, totalMacros: sumMealsMacros(today.meals) };
}

function reducer(state: MacroState, action: Action): MacroState {
  switch (action.type) {
    case 'LOAD_STATE':
      return { ...state, ...action.payload, isLoaded: true };

    case 'SET_GOALS':
      return { ...state, goals: action.payload };

    case 'SET_SETTINGS':
      return { ...state, settings: action.payload };

    case 'ADD_FOOD_ENTRY': {
      const meals = state.today.meals.map((m) =>
        m.id === action.payload.mealId
          ? { ...m, entries: [...m.entries, action.payload.entry] }
          : m
      );
      return { ...state, today: recalcToday({ ...state.today, meals }) };
    }

    case 'REMOVE_FOOD_ENTRY': {
      // Find the entry to save for undo
      let removedEntry: FoodEntry | null = null;
      const meals = state.today.meals.map((m) => {
        if (m.id === action.payload.mealId) {
          const entry = m.entries.find((e) => e.id === action.payload.entryId);
          if (entry) removedEntry = entry;
          return { ...m, entries: m.entries.filter((e) => e.id !== action.payload.entryId) };
        }
        return m;
      });
      // Add to undo stack (keep last 5)
      const undoStack = removedEntry
        ? [{ mealId: action.payload.mealId, entry: removedEntry }, ...state.undoStack].slice(0, 5)
        : state.undoStack;
      return { ...state, today: recalcToday({ ...state.today, meals }), undoStack };
    }

    case 'ADD_MEAL_SECTION': {
      const newMeal: MealSection = {
        id: generateId(),
        name: action.payload.name,
        entries: [],
        order: state.today.meals.length,
      };
      return {
        ...state,
        today: { ...state.today, meals: [...state.today.meals, newMeal] },
      };
    }

    case 'RENAME_MEAL_SECTION': {
      const meals = state.today.meals.map((m) =>
        m.id === action.payload.mealId ? { ...m, name: action.payload.name } : m
      );
      return { ...state, today: { ...state.today, meals } };
    }

    case 'REMOVE_MEAL_SECTION': {
      const meals = state.today.meals.filter((m) => m.id !== action.payload.mealId);
      return { ...state, today: recalcToday({ ...state.today, meals }) };
    }

    case 'TOGGLE_FAVORITE': {
      const exists = state.favorites.some((f) => f.id === action.payload.id);
      const favorites = exists
        ? state.favorites.filter((f) => f.id !== action.payload.id)
        : [...state.favorites, { ...action.payload, isFavorite: true }];
      return { ...state, favorites };
    }

    case 'ADD_SAVED_MEAL':
      return { ...state, savedMeals: [...state.savedMeals, action.payload] };

    case 'REMOVE_SAVED_MEAL':
      return {
        ...state,
        savedMeals: state.savedMeals.filter((m) => m.id !== action.payload),
      };

    case 'APPLY_SAVED_MEAL': {
      const savedMeal = state.savedMeals.find((m) => m.id === action.payload.savedMealId);
      if (!savedMeal) return state;
      const newEntries: FoodEntry[] = savedMeal.entries.map((e) => ({
        id: generateId(),
        food: e.food,
        quantity: e.quantity,
        macros: calculateMacros(e.food, e.quantity),
        addedAt: new Date().toISOString(),
      }));
      const meals = state.today.meals.map((m) =>
        m.id === action.payload.mealId
          ? { ...m, entries: [...m.entries, ...newEntries] }
          : m
      );
      return { ...state, today: recalcToday({ ...state.today, meals }) };
    }

    case 'COPY_PREVIOUS_DAY': {
      if (state.history.length === 0) return state;
      const prev = state.history[0];
      const copiedMeals: MealSection[] = prev.meals.map((m) => ({
        ...m,
        id: generateId(),
        entries: m.entries.map((e) => ({ ...e, id: generateId(), addedAt: new Date().toISOString() })),
      }));
      return { ...state, today: recalcToday({ ...state.today, meals: copiedMeals }) };
    }

    case 'RESET_TODAY': {
      const today = getTodayDate();
      return {
        ...state,
        today: {
          date: today,
          meals: createDefaultMeals(state.settings.defaultMealSections),
          totalMacros: { calories: 0, protein: 0, carbs: 0, fat: 0 },
        },
      };
    }

    case 'ARCHIVE_TODAY': {
      const existing = state.history.findIndex((d) => d.date === state.today.date);
      let history: DayLog[];
      if (existing >= 0) {
        history = state.history.map((d, i) => (i === existing ? state.today : d));
      } else {
        history = [state.today, ...state.history].slice(0, 365);
      }
      return { ...state, history };
    }

    case 'MARK_DAY_MANUAL': {
      const history = state.history.map((d) =>
        d.date === action.payload.date
          ? { ...d, manuallyMarked: action.payload.onDiet }
          : d
      );
      // Also handle today
      if (state.today.date === action.payload.date) {
        return {
          ...state,
          today: { ...state.today, manuallyMarked: action.payload.onDiet },
          history,
        };
      }
      return { ...state, history };
    }

    case 'UNDO_REMOVE_ENTRY': {
      if (state.undoStack.length === 0) return state;
      const [toRestore, ...restUndo] = state.undoStack;
      const meals = state.today.meals.map((m) =>
        m.id === toRestore.mealId
          ? { ...m, entries: [...m.entries, toRestore.entry] }
          : m
      );
      return { ...state, today: recalcToday({ ...state.today, meals }), undoStack: restUndo };
    }

    case 'CLEAR_UNDO_STACK': {
      return { ...state, undoStack: [] };
    }

    case 'ADD_MANUAL_FOOD': {
      const exists = state.manualFoods.some((f) => f.id === action.payload.id);
      if (exists) return state;
      return { ...state, manualFoods: [...state.manualFoods, action.payload] };
    }

    case 'REMOVE_MANUAL_FOOD': {
      return { ...state, manualFoods: state.manualFoods.filter((f) => f.id !== action.payload) };
    }

    default:
      return state;
  }
}

// ============================================================
// Context
// ============================================================
interface MacroContextValue {
  state: MacroState;
  dispatch: React.Dispatch<Action>;
  // Helpers
  addFoodEntry: (mealId: string, food: Food, quantity: number) => void;
  removeFoodEntry: (mealId: string, entryId: string) => void;
  setGoals: (goals: Goals) => void;
  setSettings: (settings: AppSettings) => void;
  toggleFavorite: (food: Food) => void;
  isFavorite: (foodId: string) => boolean;
  addSavedMeal: (name: string, entries: Array<{ food: Food; quantity: number }>) => void;
  removeSavedMeal: (id: string) => void;
  applySavedMeal: (mealId: string, savedMealId: string) => void;
  addMealSection: (name: string) => void;
  renameMealSection: (mealId: string, name: string) => void;
  removeMealSection: (mealId: string) => void;
  copyPreviousDay: () => void;
  markDayManual: (date: string, onDiet: boolean) => void;
  getAdherenceForDate: (date: string) => 'on-track' | 'off-track' | 'no-data' | 'manual';
  undoRemoveEntry: () => void;
  clearUndoStack: () => void;
  canUndo: () => boolean;
  addManualFood: (food: Food) => void;
  removeManualFood: (foodId: string) => void;
}

const MacroContext = createContext<MacroContextValue | null>(null);

// ============================================================
// Provider
// ============================================================
export function MacroProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initialState);
  const saveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Load persisted state on mount
  useEffect(() => {
    (async () => {
      try {
        const [goalsStr, todayStr, historyStr, favStr, savedStr, settingsStr, lastDateStr] =
          await AsyncStorage.multiGet([
            KEYS.GOALS,
            KEYS.TODAY,
            KEYS.HISTORY,
            KEYS.FAVORITES,
            KEYS.SAVED_MEALS,
            KEYS.SETTINGS,
            KEYS.LAST_DATE,
          ]);

        const goals: Goals = goalsStr[1] ? JSON.parse(goalsStr[1]) : DEFAULT_GOALS;
        const history: DayLog[] = historyStr[1] ? JSON.parse(historyStr[1]) : [];
        const favorites: Food[] = favStr[1] ? JSON.parse(favStr[1]) : [];
        const savedMeals: SavedMeal[] = savedStr[1] ? JSON.parse(savedStr[1]) : [];
        const settings: AppSettings = settingsStr[1] ? JSON.parse(settingsStr[1]) : DEFAULT_SETTINGS;
        const lastDate: string = lastDateStr[1] ?? '';
        const currentDate = getTodayDate();

        let today: DayLog;

        if (lastDate && lastDate !== currentDate) {
          // New day — archive previous day and reset
          const prevTodayStr = todayStr[1];
          if (prevTodayStr) {
            const prevToday: DayLog = JSON.parse(prevTodayStr);
            const existing = history.findIndex((d) => d.date === prevToday.date);
            if (existing >= 0) {
              history[existing] = prevToday;
            } else {
              history.unshift(prevToday);
            }
          }
          today = {
            date: currentDate,
            meals: createDefaultMeals(settings.defaultMealSections),
            totalMacros: { calories: 0, protein: 0, carbs: 0, fat: 0 },
          };
        } else {
          today = todayStr[1]
            ? JSON.parse(todayStr[1])
            : {
                date: currentDate,
                meals: createDefaultMeals(settings.defaultMealSections),
                totalMacros: { calories: 0, protein: 0, carbs: 0, fat: 0 },
              };
        }

        dispatch({
          type: 'LOAD_STATE',
          payload: { goals, today, history: history.slice(0, 365), favorites, savedMeals, settings },
        });
      } catch (e) {
        dispatch({ type: 'LOAD_STATE', payload: {} });
      }
    })();
  }, []);

  // Persist state changes with debounce
  useEffect(() => {
    if (!state.isLoaded) return;
    if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    saveTimerRef.current = setTimeout(async () => {
      try {
        const currentDate = getTodayDate();
        await AsyncStorage.multiSet([
          [KEYS.GOALS, JSON.stringify(state.goals)],
          [KEYS.TODAY, JSON.stringify(state.today)],
          [KEYS.HISTORY, JSON.stringify(state.history)],
          [KEYS.FAVORITES, JSON.stringify(state.favorites)],
          [KEYS.SAVED_MEALS, JSON.stringify(state.savedMeals)],
          [KEYS.SETTINGS, JSON.stringify(state.settings)],
          [KEYS.LAST_DATE, currentDate],
        ]);
      } catch (e) {
        // ignore storage errors
      }
    }, 300);
    return () => {
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    };
  }, [state]);

  // ---- Helpers ----
  const addFoodEntry = useCallback((mealId: string, food: Food, quantity: number) => {
    const entry: FoodEntry = {
      id: generateId(),
      food,
      quantity,
      macros: calculateMacros(food, quantity),
      addedAt: new Date().toISOString(),
    };
    dispatch({ type: 'ADD_FOOD_ENTRY', payload: { mealId, entry } });
  }, []);

  const removeFoodEntry = useCallback((mealId: string, entryId: string) => {
    dispatch({ type: 'REMOVE_FOOD_ENTRY', payload: { mealId, entryId } });
  }, []);

  const setGoals = useCallback((goals: Goals) => {
    dispatch({ type: 'SET_GOALS', payload: goals });
  }, []);

  const setSettings = useCallback((settings: AppSettings) => {
    dispatch({ type: 'SET_SETTINGS', payload: settings });
  }, []);

  const toggleFavorite = useCallback((food: Food) => {
    dispatch({ type: 'TOGGLE_FAVORITE', payload: food });
  }, []);

  const isFavorite = useCallback(
    (foodId: string) => state.favorites.some((f) => f.id === foodId),
    [state.favorites]
  );

  const addSavedMeal = useCallback(
    (name: string, entries: Array<{ food: Food; quantity: number }>) => {
      const meal: SavedMeal = {
        id: generateId(),
        name,
        entries,
        createdAt: new Date().toISOString(),
      };
      dispatch({ type: 'ADD_SAVED_MEAL', payload: meal });
    },
    []
  );

  const removeSavedMeal = useCallback((id: string) => {
    dispatch({ type: 'REMOVE_SAVED_MEAL', payload: id });
  }, []);

  const applySavedMeal = useCallback((mealId: string, savedMealId: string) => {
    dispatch({ type: 'APPLY_SAVED_MEAL', payload: { mealId, savedMealId } });
  }, []);

  const addMealSection = useCallback((name: string) => {
    dispatch({ type: 'ADD_MEAL_SECTION', payload: { name } });
  }, []);

  const renameMealSection = useCallback((mealId: string, name: string) => {
    dispatch({ type: 'RENAME_MEAL_SECTION', payload: { mealId, name } });
  }, []);

  const removeMealSection = useCallback((mealId: string) => {
    dispatch({ type: 'REMOVE_MEAL_SECTION', payload: { mealId } });
  }, []);

  const copyPreviousDay = useCallback(() => {
    dispatch({ type: 'COPY_PREVIOUS_DAY' });
  }, []);

  const markDayManual = useCallback((date: string, onDiet: boolean) => {
    dispatch({ type: 'MARK_DAY_MANUAL', payload: { date, onDiet } });
  }, []);

  const historyByDate = useMemo(
    () => new Map(state.history.map((d) => [d.date, d])),
    [state.history]
  );

  const getAdherenceForDate = useCallback(
    (date: string): 'on-track' | 'off-track' | 'no-data' | 'manual' => {
      const dayLog = date === state.today.date ? state.today : historyByDate.get(date);

      if (!dayLog) return 'no-data';
      if (dayLog.manuallyMarked) return 'manual';

      const totalCal = dayLog.totalMacros.calories;
      if (totalCal === 0) return 'no-data';

      const margin = state.settings.adherenceMargin;
      const goalCal = state.goals.calories;
      const lower = goalCal * (1 - margin);
      const upper = goalCal * (1 + margin);

      return totalCal >= lower && totalCal <= upper ? 'on-track' : 'off-track';
    },
    [state.today, historyByDate, state.goals, state.settings]
  );

  const undoRemoveEntry = useCallback(() => {
    dispatch({ type: 'UNDO_REMOVE_ENTRY' });
  }, []);

  const clearUndoStack = useCallback(() => {
    dispatch({ type: 'CLEAR_UNDO_STACK' });
  }, []);

  const canUndo = useCallback(() => {
    return state.undoStack.length > 0;
  }, [state.undoStack]);

  const addManualFood = useCallback((food: Food) => {
    dispatch({ type: 'ADD_MANUAL_FOOD', payload: food });
  }, []);

  const removeManualFood = useCallback((foodId: string) => {
    dispatch({ type: 'REMOVE_MANUAL_FOOD', payload: foodId });
  }, []);

  const value: MacroContextValue = useMemo(
    () => ({
      state,
      dispatch,
      addFoodEntry,
      removeFoodEntry,
      setGoals,
      setSettings,
      toggleFavorite,
      isFavorite,
      addSavedMeal,
      removeSavedMeal,
      applySavedMeal,
      addMealSection,
      renameMealSection,
      removeMealSection,
      copyPreviousDay,
      markDayManual,
      getAdherenceForDate,
      undoRemoveEntry,
      clearUndoStack,
      canUndo,
      addManualFood,
      removeManualFood,
    }),
    [
      state,
      addFoodEntry,
      removeFoodEntry,
      setGoals,
      setSettings,
      toggleFavorite,
      isFavorite,
      addSavedMeal,
      removeSavedMeal,
      applySavedMeal,
      addMealSection,
      renameMealSection,
      removeMealSection,
      copyPreviousDay,
      markDayManual,
      getAdherenceForDate,
      undoRemoveEntry,
      clearUndoStack,
      canUndo,
      addManualFood,
      removeManualFood,
    ]
  );

  return <MacroContext.Provider value={value}>{children}</MacroContext.Provider>;
}

export function useMacro(): MacroContextValue {
  const ctx = useContext(MacroContext);
  if (!ctx) throw new Error('useMacro must be used within MacroProvider');
  return ctx;
}
