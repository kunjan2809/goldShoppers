import { AxiosError } from "axios";
import React from "react";

export interface DataProps {
    [key: string]: string | boolean | number | DataProps | React.ReactElement | DataProps[] | null | Object | SalesProps
}

export interface invoiceCreationAddRemoveProps {
    [key: number]: number
}

export interface CustomAxiosError extends Omit<AxiosError, 'response'> {
    response?: {
        data: {
            error: string
        }
    }
}

export interface AuthTokenType {
    Authorization: string
}

export interface UserType {
    email: string
    fullname: string
    id: string
    created_at: string
    role: string
    last_login: string
    is_superuser?: boolean
    contact_no?: string | number
    is_active: boolean
    permissions: any
}

export interface AuthProps {
    errorCallBack?: () => void,
    successCallBack?: () => void,
}

export interface StoreProps {
    user: UserType | null
    updatePasswordUserId: number | null
}

export enum ActionTypes {
    UPDATE_USER_INFO = "[action] update user info",
    UPDATE_PASSWORD_USER_ID = "[action] update password user id"
}

export type ActionProps = {
    type: ActionTypes.UPDATE_USER_INFO,
    payload: UserType | null
} | {
    type: ActionTypes.UPDATE_PASSWORD_USER_ID,
    payload: number | null
}

export interface StoreProviderProps {
    state: StoreProps,
    dispatch: (arg: ActionProps) => void
}

export interface FormModalProps {
    isVisible?: boolean
    onSuccessCallBack: (data?: number) => void
    onClose: () => void
    groups?: GroupProps[]
}

export interface FormModalPropsVendors {
    initialData: ModalData,
    modalType: String
    isVisible?: boolean
    onSuccessCallBack: (data?: number) => void
    onClose: () => void
}

export interface FormModalPropsCustomers {
    initialData: ModalDataCustomer,
    modalType: String
    isVisible?: boolean
    onSuccessCallBack: (data?: number) => void
    onClose: () => void
}

export interface FormModalPropsRole {
    initialData: ModalDataRole,
    modalType: String
    isVisible?: boolean
    onSuccessCallBack: (data?: number) => void
    onClose: () => void
}

export interface FormModalPropsUsers {
    initialData: ModalDataUsers,
    modalType: String
    isVisible?: boolean
    onSuccessCallBack: (data?: number) => void
    onClose: () => void
}

export interface GroupProps {
    id: number
    name: string
    belongs_to: {
        name: string
        id: number
    } | null
    created_at: string
    total_items: number
}

export interface ItemGroupProps {
    id: number
    name: string
    belongs_to: {
        name: string
        id: number
    } | null
    created_at: string
    total_items: number
}

export interface InventoryProps {
    id: number
    code: string
    name: string
    created_by: {
        email: string
    }
    group: {
        name: string
        id: number
    }
    created_at: string
    remaining: number
    price: number
    photo: string
    total?: number
    units?: string
}
export interface SalesProps {
    id: number
    customerData_date: string
    customerData_account: string
    customerData_series: string
    salesData_itemName: string
    salesData_type: string
    salesData_stamp: string
    salesData_unit: string
    salesData_pc: string
    salesData_grwt: string
    salesData_less: string
    salesData_netwt: string
    salesData_tunch: string
    salesData_wstg: string
    salesData_rate: string
    salesData_lbr: string
    salesData_on: string
    salesData_fine: string
    salesData_total: string
    amountData_panels: string
    amountData_method: string
    amountData_amtGrwt: string
    amountData_tunch: string
    amountData_fine: string
    amountData_rate: string
    amountData_total: string
    summeryData_title: string
    summeryData_pc: string
    summeryData_grwt: string
    summeryData_fine: string
    summeryData_less: string
    summeryData_wstg: string
    summeryData_netwt: string
    summeryData_paymentMethodGrwt: string
    summeryData_lbr: string
    created_at: string
    updated_at: string
    created_by: number
}


export interface InvoiceCreationProps {
    id: number
    item: string
    qty: number
    price: number
    total: number
    action?: React.ReactElement
}

export interface ShopProps {
    created_at: string
    name: string
    created_by: DataProps
    created_by_email?: string
    id: number
}

export interface CustomerProps {
    created_at: string
    name: string
    created_by: DataProps
    created_by_email?: string
    group_name?: number
    id: number
}

export interface invoiceType {
    id: number
    created_at: string
    created_by_email: string
    invoice_items: InvoiceCreationProps[]
    shop_name: string
}

export interface roleType {
    id?: number
    name?: string
    permissions?: any
}
export interface ModalData {
    address?: string
    contactno?: string
    email?: string
    name?: string
    userId?: number
}

export interface ModalDataCustomer {
    CustomerId?: number
    name?: string
    address?: string
    contactno?: string
    alternate_contact?: string
    dob?: any
    group_name?: any
}

export interface ModalDataGroup {
    id?: number
    name?: string
    belongs_to_id?: number
}

export interface ModalDataItem {
    id?: number
    name?: string
    price?: number
    total?: number
    group_id?: number
    labour_upon?: string,
    stock_method?: string,
    units?: string,
    gold_fine_amount?: number,
    gold_fine_choice?: string,
    silver_fine_amount?: number,
    silver_fine_choice?: string,
    opening_balance_total_amount_choice?: string,
    opening_balance_total_amount?: number
}

export interface ModalDataRole {
    id?: number
    name?: string
    permissions?: any
}

export interface ModalDataUsers {
    userId?: number
    email?: string
    fullname?: string
    role?: string
    contact_no?: string
    description?: string
}

export interface PermissionProps {
    view?: boolean
    change?: boolean
    delete?: boolean
    add?: boolean
}

export interface GroupOptions {
    label: string,
    value: string | number
}

export interface DetailsPanelData {
    date?: any
    account?: string
    series?: string
    billNo?: string | number
    checkbox?: any
}

export interface VlaueProps {
    value: string
    label: string
}


