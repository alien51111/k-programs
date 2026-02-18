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
    initialApplicants,
    initialAccounts,
    generateTempPassword,
    type Program,
    type Event,
    type Person,
    type Applicant,
    type ApplicantStatus,
    type Account,
} from "./data";

// ── State ───────────────────────────────────────
export interface AppState {
    programs: Program[];
    events: Event[];
    people: Person[];
    applicants: Applicant[];
    accounts: Account[];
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
    | { type: "DELETE_PERSON"; payload: string }
    | { type: "ADD_APPLICANT"; payload: Applicant }
    | { type: "UPDATE_APPLICANT_STATUS"; payload: { id: string; status: ApplicantStatus; stepId?: string } }
    | { type: "ADD_ACCOUNT"; payload: Account }
    | { type: "UPDATE_ACCOUNT"; payload: Account }
    | { type: "DELETE_ACCOUNT"; payload: string };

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
        case "ADD_APPLICANT":
            return { ...state, applicants: [...state.applicants, action.payload] };
        case "UPDATE_APPLICANT_STATUS":
            return {
                ...state,
                applicants: state.applicants.map((a) =>
                    a.id === action.payload.id
                        ? {
                            ...a,
                            status: action.payload.status,
                            ...(action.payload.stepId ? { currentStepId: action.payload.stepId } : {}),
                            tempPassword: action.payload.status === "approved" ? generateTempPassword() : undefined,
                        }
                        : a
                ),
            };
        case "ADD_ACCOUNT":
            return { ...state, accounts: [...state.accounts, action.payload] };
        case "UPDATE_ACCOUNT":
            return {
                ...state,
                accounts: state.accounts.map((a) =>
                    a.id === action.payload.id ? action.payload : a
                ),
            };
        case "DELETE_ACCOUNT":
            return { ...state, accounts: state.accounts.filter((a) => a.id !== action.payload) };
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
        applicants: initialApplicants,
        accounts: initialAccounts,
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
