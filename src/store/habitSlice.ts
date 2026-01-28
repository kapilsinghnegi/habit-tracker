import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import type { PayloadAction } from "@reduxjs/toolkit";

export interface Habit {
  id: string;
  name: string;
  frequency: "daily" | "weekly" | "monthly";
  completedDates: string[];
  createdAt: string;
}

interface HabitState {
  habits: Habit[];
  isLoading?: boolean;
  error: string | null;
}

const initialState: HabitState = {
  habits: [],
  isLoading: false,
  error: null,
};

export const fetchHabits = createAsyncThunk(
  "habits/fetchHabits",
  async (): Promise<Habit[]> => {
    await new Promise(resolve => setTimeout(resolve, 1000));
    try {
      const habitsData = localStorage.getItem("habits");
      return habitsData ? JSON.parse(habitsData) : [];
    } catch {
      return [];
    }
  },
);

export const habitSlice = createSlice({
  name: "habits",
  initialState,
  reducers: {
    addHabit: (
      state,
      action: PayloadAction<{
        name: string;
        frequency: "daily" | "weekly" | "monthly";
      }>,
    ) => {
      const newHabit: Habit = {
        id: crypto.randomUUID().slice(0, 8),
        name: action.payload.name,
        frequency: action.payload.frequency,
        completedDates: [],
        createdAt: new Date().toISOString(),
      };
      state.habits.push(newHabit);
    },
    toggleHabit: (
      state,
      action: PayloadAction<{ id: string; date: string }>,
    ) => {
      const habit = state.habits.find(habit => habit.id === action.payload.id);
      if (!habit) return;

      const index = habit.completedDates.indexOf(action.payload.date);
      if (index > -1) {
        habit.completedDates.splice(index, 1);
      } else {
        habit.completedDates.push(action.payload.date);
      }
    },
    removeHabit: (state, action: PayloadAction<{ id: string }>) => {
      if (!state.habits.length) return;
      state.habits = state.habits.filter(
        habit => habit.id !== action.payload.id,
      );
    },
  },
  extraReducers: builder => {
    builder
      .addCase(fetchHabits.pending, state => {
        state.isLoading = true;
      })
      .addCase(fetchHabits.fulfilled, (state, action) => {
        state.isLoading = false;
        state.habits = action.payload;
      })
      .addCase(fetchHabits.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.error.message || "Failed to fetch habits";
      })
      .addMatcher(
        action =>
          action.type === addHabit.type ||
          action.type === toggleHabit.type ||
          action.type === removeHabit.type,
        state => {
          localStorage.setItem("habits", JSON.stringify(state.habits));
        },
      );
  },
});

export const { addHabit, toggleHabit, removeHabit } = habitSlice.actions;
export default habitSlice.reducer;
