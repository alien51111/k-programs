"use client";

import {
    createContext,
    useContext,
    useReducer,
    useState,
    type ReactNode,
    type Dispatch,
} from "react";
import {
    initialPrograms,
    initialEvents,
    initialPeople,
    type Program,
    type Event,
    type Person,
} from "./data";

// ── State ───────────────────────────────────────
export interface AppState {
    programs: Program[];
    events: Event[];
    people: Person[];
}

// ── Actions ─────────────────────────────────────
type Action =
    | { type: "ADD_PROGRAM"; payload: Program }
    | { type: "ADD_EVENT"; payload: Event }
    | { type: "ADD_PERSON"; payload: Person }
    | { type: "UPDATE_PROGRAM"; payload: Program }
    | { type: "UPDATE_EVENT"; payload: Event }
    | { type: "DELETE_PROGRAM"; payload: string }
    | { type: "DELETE_EVENT"; payload: string }
    | { type: "DELETE_PERSON"; payload: string };

function appReducer(state: AppState, action: Action): AppState {
    switch (action.type) {
        case "ADD_PROGRAM":
            return { ...state, programs: [...state.programs, action.payload] };
        case "ADD_EVENT":
            return { ...state, events: [...state.events, action.payload] };
        case "ADD_PERSON":
            return { ...state, people: [...state.people, action.payload] };
        case "UPDATE_PROGRAM":
            return {
                ...state,
                programs: state.programs.map((p) =>
                    p.id === action.payload.id ? action.payload : p
                ),
            };
        case "UPDATE_EVENT":
            return {
                ...state,
                events: state.events.map((e) =>
                    e.id === action.payload.id ? action.payload : e
                ),
            };
        case "DELETE_PROGRAM":
            return { ...state, programs: state.programs.filter((p) => p.id !== action.payload) };
        case "DELETE_EVENT":
            return { ...state, events: state.events.filter((e) => e.id !== action.payload) };
        case "DELETE_PERSON":
            return { ...state, people: state.people.filter((p) => p.id !== action.payload) };
        default:
            return state;
    }
}

// ── Context ─────────────────────────────────────
interface AppContextValue {
    state: AppState;
    dispatch: Dispatch<Action>;
    hijri: boolean;
    setHijri: (v: boolean) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
    const [state, dispatch] = useReducer(appReducer, {
        programs: initialPrograms,
        events: initialEvents,
        people: initialPeople,
    });
    const [hijri, setHijri] = useState(false);

    return (
        <AppContext.Provider value={{ state, dispatch, hijri, setHijri }}>
            {children}
        </AppContext.Provider>
    );
}

export function useApp() {
    const ctx = useContext(AppContext);
    if (!ctx) throw new Error("useApp must be used within AppProvider");
    return ctx;
}
