import { createContext, FC, useReducer } from "react"
import { ActionTypes, CustomerProps, StoreProviderProps } from "./types"
import { toggleFullSceen } from "./functions"
import { DataType, DataTypeAmountTable } from "../pages/sales/utils/type"

export interface SaleStoreProps {
    sidebarCollapse: boolean
    fullScreenMode: boolean
    amountTableData: DataTypeAmountTable[] | null
    saleTableData: DataType[] | null
    totalTableData: any[]
    customerData: any | null
    initialData: any | null
}

export enum SaleActionTypes {
    TOGGLE_SIDEBAR = "TOGGLE_SIDEBAR",
    ClOSE_SIDEBAR = "ClOSE_SIDEBAR",
    TOGGLE_FULL_SCREEN_MODE = "TOGGLE_FULL_SCREEN_MODE",
    SET_AMOUNT_TABLE_DATA = "SET_AMOUNT_TABLE_DATA",
    SET_SALE_TABLE_DATA = "SET_SALE_TABLE_DATA",
    SET_TOTAL_TABLE_DATA = "SET_TOTAL_TABLE_DATA",
    SET_CUSTOMER_DATA = 'SET_CUSTOMER_DATA',
    SET_INITIAL_DATA = 'SET_INITIAL_DATA'
}

export type SaleActionProps = {
    type: SaleActionTypes.TOGGLE_SIDEBAR,
    payload?: boolean
} | {
    type: SaleActionTypes.ClOSE_SIDEBAR,
    payload?: boolean
} | {
    type: SaleActionTypes.TOGGLE_FULL_SCREEN_MODE,
    payload?: boolean
} | {
    type: SaleActionTypes.SET_AMOUNT_TABLE_DATA,
    payload?: DataTypeAmountTable[]
} | {
    type: SaleActionTypes.SET_SALE_TABLE_DATA,
    payload?: DataType[]
} | {
    type: SaleActionTypes.SET_TOTAL_TABLE_DATA,
    payload?: any[]
} | {
    type: SaleActionTypes.SET_CUSTOMER_DATA,
    payload?: any | null
} | {
    type: SaleActionTypes.SET_INITIAL_DATA,
    payload?: any | null
}

export interface SaleStoreProviderProps {
    state: SaleStoreProps,
    dispatch: (arg: SaleActionProps) => void
}

const initialState: SaleStoreProps = {
    sidebarCollapse: false,
    fullScreenMode: false,
    amountTableData: null,
    saleTableData: null,
    totalTableData: [],
    customerData: null,
    initialData: null
}

const saleReducer = (
    state: SaleStoreProps,
    action: SaleActionProps): SaleStoreProps => {

    if (action.type === SaleActionTypes.TOGGLE_SIDEBAR) {
        return {
            ...state,
            sidebarCollapse: !state.sidebarCollapse
        }
    }

    if (action.type === SaleActionTypes.ClOSE_SIDEBAR) {
        return {
            ...state,
            sidebarCollapse: true
        }
    }

    if (action.type === SaleActionTypes.TOGGLE_FULL_SCREEN_MODE) {
        toggleFullSceen()
        return {
            ...state,
            fullScreenMode: !state.fullScreenMode,
            sidebarCollapse: true
        }
    }

    if (action.type === SaleActionTypes.SET_AMOUNT_TABLE_DATA) {
        return {
            ...state,
            amountTableData: action?.payload ?? []
        }
    }

    if (action.type === SaleActionTypes.SET_SALE_TABLE_DATA) {
        return {
            ...state,
            saleTableData: action?.payload ?? []
        }
    }

    if (action.type === SaleActionTypes.SET_TOTAL_TABLE_DATA) {
        return {
            ...state,
            totalTableData: action?.payload ?? []
        }
    }

    if (action.type === SaleActionTypes.SET_CUSTOMER_DATA) {
        return {
            ...state,
            customerData: action?.payload ?? null
        }
    }

    if (action.type === SaleActionTypes.SET_INITIAL_DATA) {
        return {
            ...state,
            initialData: action?.payload ?? null
        }
    }

    return state
}

export const SaleStore = createContext<SaleStoreProviderProps>({ state: initialState, dispatch: () => null })

const SaleStoreProvider: FC = ({ children }) => {

    const [state, dispatch] = useReducer(saleReducer, initialState)

    const { Provider } = SaleStore

    return <Provider value={{ state, dispatch }}>{children}</Provider>

}

export default SaleStoreProvider