import { DataType, DataTypeAmountTable } from "./type";

export const calculateNetwt = (record: DataType) => {
    let grwt = Number(record?.grwt ?? 0)
    let less = Number(record?.less ?? 0)
    let netwt = (grwt - less).toFixed(3)
    return netwt
}

export const calculateFine = (record: DataType) => {
    let netwt = Number(calculateNetwt(record))
    let tunch = Number(record?.tunch ?? 0)
    let wstg = Number(record?.wstg ?? 0)
    let lbr = Number(record?.lbr ?? 0)
    let on = record.on?.value

    let fine = (netwt * ((tunch + wstg) * 0.01))
    if (on === '%') {
        fine += 0.01 * (lbr * fine)
    }

    return fine.toFixed(3)
}

export const calculateTotal = (record: DataType) => {
    let rate = Number(record?.rate ?? 0)
    let pc = Number(record?.pc ?? 0)
    let lbr = Number(record?.lbr ?? 0)
    let fine = Number(calculateFine(record))
    let netwt = Number(calculateNetwt(record))
    let on = record.on?.value
    let unit = record.unit?.value
    let rateTotal = 0
    let lbrTotal = 0

    if (unit === 'Pc')
        rateTotal = rate * pc
    else
        rateTotal = rate * fine

    if (on === 'Wt')
        lbrTotal = netwt * lbr
    else if (on === 'Pc')
        lbrTotal = pc * lbr
    else if (on === 'Rs')
        lbrTotal = lbr

    let total = (rateTotal + lbrTotal).toFixed(2)
    return total
}

export const calculateTotalPc = (records: DataType[]) => {
    let totalPc = {
        sale: 0,
        receiveAndPurchase: 0,
        total: 0,
    }
    records.forEach((record) => {
        if (record.type.value === 'S' || record.type.value === '')
            totalPc.sale += Number(record?.pc ?? 0)
        else if (record.type.value === 'SR' || record.type.value === 'P')
            totalPc.receiveAndPurchase += Number(record?.pc ?? 0)
    })
    totalPc = { ...totalPc, total: (totalPc.sale - totalPc.receiveAndPurchase) }
    return totalPc
}

export const calculateTotalGrwt = (records: DataType[]) => {
    let totalGrwt = {
        sale: 0,
        receiveAndPurchase: 0,
        total: 0,
    }
    records.forEach((record) => {
        if (record.type.value === 'S' || record.type.value === '')
            totalGrwt.sale += Number(record?.grwt ?? 0)
        else if (record.type.value === 'SR' || record.type.value === 'P')
            totalGrwt.receiveAndPurchase += Number(record?.grwt ?? 0)
    })
    totalGrwt = { ...totalGrwt, total: (totalGrwt.sale - totalGrwt.receiveAndPurchase) }
    return totalGrwt
}

export const calculateTotalFine = (records: DataType[]) => {
    let totalFine = {
        sale: 0,
        receiveAndPurchase: 0,
        total: 0,
    }
    records.forEach((record) => {
        if (record.type.value === 'S' || record.type.value === '')
            totalFine.sale += Number(calculateFine(record))
        else if (record.type.value === 'SR' || record.type.value === 'P')
            totalFine.receiveAndPurchase += Number(calculateFine(record))
    })
    totalFine = { ...totalFine, total: (totalFine.sale - totalFine.receiveAndPurchase) }
    return totalFine
}

export const calculateTotalLbr = (records: DataType[]) => {
    let totalLbr = {
        sale: 0,
        receiveAndPurchase: 0,
        total: 0,
    }
    records.forEach((record) => {
        if (record.type.value === 'S' || record.type.value === '')
            totalLbr.sale += Number(record?.lbr ?? 0)
        else if (record.type.value === 'SR' || record.type.value === 'P')
            totalLbr.receiveAndPurchase += Number(record?.lbr ?? 0)
    })
    totalLbr = { ...totalLbr, total: (totalLbr.sale - totalLbr.receiveAndPurchase) }
    return totalLbr
}

export const calculateTotalLess = (records: DataType[]) => {
    let totalLess = {
        sale: 0,
        receiveAndPurchase: 0,
        total: 0,
    }
    records.forEach((record) => {
        if (record.type.value === 'S' || record.type.value === '')
            totalLess.sale += Number(record?.less ?? 0)
        else if (record.type.value === 'SR' || record.type.value === 'P')
            totalLess.receiveAndPurchase += Number(record?.less ?? 0)
    })
    totalLess = { ...totalLess, total: (totalLess.sale - totalLess.receiveAndPurchase) }
    return totalLess
}

export const calculateTotalNetwt = (records: DataType[]) => {
    let totalNetwt = {
        sale: 0,
        receiveAndPurchase: 0,
        total: 0,
    }
    records.forEach((record) => {
        if (record.type.value === 'S' || record.type.value === '')
            totalNetwt.sale += Number(record?.netwt ?? 0)
        else if (record.type.value === 'SR' || record.type.value === 'P')
            totalNetwt.receiveAndPurchase += Number(record?.netwt ?? 0)
    })
    totalNetwt = { ...totalNetwt, total: (totalNetwt.sale - totalNetwt.receiveAndPurchase) }
    return totalNetwt
}

export const calculateTotalWstg = (records: DataType[]) => {
    let totalWstg = {
        sale: 0,
        receiveAndPurchase: 0,
        total: 0,
    }
    records.forEach((record) => {
        if (record.type.value === 'S' || record.type.value === '')
            totalWstg.sale += Number(record?.wstg ?? 0)
        else if (record.type.value === 'SR' || record.type.value === 'P')
            totalWstg.receiveAndPurchase += Number(record?.wstg ?? 0)
    })
    totalWstg = { ...totalWstg, total: (totalWstg.sale - totalWstg.receiveAndPurchase) }
    return totalWstg
}

export const calculateTotalOfTotalTable = (records: DataType[]) => {
    let total = {
        sale: 0,
        receiveAndPurchase: 0,
        total: 0
    }
    records.forEach((record) => {
        if (record.type.value === 'S' || record.type.value === '')
            total.sale += Number(calculateTotal(record))
        else if (record.type.value === 'SR' || record.type.value === 'P')
            total.receiveAndPurchase += Number(calculateTotal(record))
    })
    total = { ...total, total: (total.sale - total.receiveAndPurchase) }
    return total
}

export const calculateGrossFine = (record: DataTypeAmountTable) => {
    let grwt = Number(record?.amtGrwt ?? 0)
    let tunch = Number(record?.tunch ?? 100)
    tunch = tunch === 0 ? 100 : tunch

    let fine = (grwt * ((tunch) * 0.01))
    return fine === 0 ? "0.000" : fine.toFixed(3)
}

export const calculatePaymentAmountFine = (record: DataTypeAmountTable) => {
    if (record.rate === "" || record.rate === null || Number(record.rate) === 0)
        return '0.000'

    let amt = Number(record?.amtGrwt ?? 0)
    let tunch = Number(record?.tunch ?? 100)
    let rate = Number(record?.rate ?? 1)

    tunch = tunch === 0 ? 100 : tunch
    rate = rate === 0 ? 1 : rate
    let fine = ((amt / rate) * ((tunch) * 0.01))


    return fine.toFixed(3)
}

export const calculatePaymentAmountTotal = (record: DataTypeAmountTable) => {
    let total = Number(record.amtGrwt ?? 0)
    return total === 0 ? "0.00" : total.toFixed(2)
}

export const calculateBhavFine = (record: DataTypeAmountTable) => {
    console.log('record', record)
    let fine = 0
    let tunch = Number(record?.tunch ?? 100)
    tunch = tunch === 0 ? 100 : tunch

    if (record?.amtGrwt === '' || Number(record?.amtGrwt) === 0) {
        let total = Number(record?.total ?? 0)
        let rate = Number(record?.rate ?? 1)
        rate = rate === 0 ? 1 : rate
        fine = ((total / rate) * ((tunch) * 0.01))
        console.log('fine', fine, rate, total)
    }
    else {
        let grwt = Number(record?.amtGrwt ?? 0)
        fine = (grwt * ((tunch) * 0.01))
    }
    // console.log('fine', fine)
    return fine === 0 ? "0.000" : fine.toFixed(3)
}

export const calculateBhavTotal = (record: DataTypeAmountTable) => {
    if (record?.amtGrwt === '' || Number(record?.amtGrwt) === 0) {
        return Number(record?.total).toFixed(2)
    }
    else {
        let rate = Number(record?.rate ?? 0)
        let fine = Number(calculateBhavFine(record))
        let total = (rate * fine)
        return total === 0 ? "0.00" : total.toFixed(2)
    }
}

export const calculateAmountTableTotal = (record: DataTypeAmountTable) => {
    let rate = Number(record?.rate ?? 0)
    let fine = Number(calculateGrossFine(record))
    let total = (rate * fine)

    return total === 0 ? "0.00" : total.toFixed(2)
}
