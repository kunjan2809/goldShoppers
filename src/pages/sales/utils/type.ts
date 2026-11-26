export interface Item {
    key: string;
    name: string;
    age: string;
    address: string;
    lastRow?: string
    panels?: panels
    total: string
}

interface panels {
    value: string
    label: string
    valueType?: string
}

export interface EditableRowProps {
    index: number;
}

export interface EditableCellProps {
    title: React.ReactNode;
    editable: boolean;
    children: React.ReactNode;
    dataIndex: keyof Item;
    record: Item;
    handleSave: (record: Item) => void;
    className?: string
}

export interface DataType {
    key: React.Key;
    type: {
        label: string
        value: string | number
    }
    name: {
        label: string
        value: string | number
    }
    stamp: {
        label: string
        value: string | number
    }
    unit: {
        label: string
        value: string | number
    }
    grwt?: string
    less?: string
    netwt: string
    tunch?: string
    wstg?: string
    rate?: string
    lbr: string
    on: {
        label: string
        value: string | number
    }
    fine: string
    total: string
    pc: string
}

export interface DataTypeAmountTable {
    key: React.Key;
    panels: {
        label: string
        value: string | number
        valueType?: string
    }
    paymentMethodItem?: {
        label: string
        value: string | number
    }
    amtGrwt: string
    tunch: string
    fine: string
    rate: string
    total: string
}

export interface SummeryDataProps {
    title: string,
    paymentMethodGrwt: string,
    grwt: string,
    fine: string,
    lbr: string,
    total: string
}

export interface InvoiceData {
    previousBalance: PreviousBalance
    subTotal: SubTotal
    adjustment: Adjustment
    total: string
}

export interface PreviousBalance {
    fine: string
    amount: string
}

export interface SubTotal {
    fine: string
    amount: string
}

export interface Adjustment {
    type: string
    value: string
    total: string
}