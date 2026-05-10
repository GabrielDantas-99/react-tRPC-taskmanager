import type { TaskStatus } from "@/db/schema";
import { useReducer } from "react";

interface FilterState {
  status: TaskStatus | undefined;
  userId: string | undefined;
}

type FilterAction =
  | { type: "SET_STATUS"; payload: TaskStatus | undefined }
  | { type: "SET_USER"; payload: string | undefined }
  | { type: "RESET" };

const initialState: FilterState = {
  status: undefined,
  userId: undefined,
};

function filterReducer(state: FilterState, action: FilterAction): FilterState {
  switch (action.type) {
    case "SET_STATUS":
      return { ...state, status: action.payload };
    case "SET_USER":
      return { ...state, userId: action.payload };
    case "RESET":
      return initialState;
  }
}

export function useTaskFilters() {
  const [filters, dispatch] = useReducer(filterReducer, initialState);

  return {
    filters,
    setStatus: (status: TaskStatus | undefined) =>
      dispatch({ type: "SET_STATUS", payload: status }),
    setUser: (userId: string | undefined) =>
      dispatch({ type: "SET_USER", payload: userId }),
    reset: () => dispatch({ type: "RESET" }),
  };
}
