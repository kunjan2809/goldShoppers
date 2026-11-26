import { useContext, useEffect } from "react"
import { authHandler, getCustomers, getGroups, getInventories, getInvoice, getItemGroups, getRoles, getShops, getSales } from "./functions"
import { store } from "./store"
import { ActionTypes, AuthProps, CustomerProps, GroupProps, InventoryProps, invoiceType, ItemGroupProps, roleType, SalesProps, ShopProps, UserType } from "./types"

export const useAuth = async (
  {
    errorCallBack,
    successCallBack
  }: AuthProps) => {

  const { dispatch } = useContext(store)

  useEffect(() => {
    const checkUser = async () => {
      const user: UserType | null = await authHandler()
      if (!user) {
        if (errorCallBack) {
          errorCallBack()
        }
        return
      }
      if (successCallBack) {
        dispatch({ type: ActionTypes.UPDATE_USER_INFO, payload: user })
        successCallBack()
      }
    }
    checkUser()
  }, [])
}

export const useGetGroups = (
  setGroup: (data: GroupProps[]) => void,
  setFetching: (val: boolean) => void) => {

  useEffect(() => {
    getGroups(setGroup, setFetching)
  }, [])
}

export const useGetItemGroups = (
  setGroup: (data: ItemGroupProps[]) => void,
  setFetching: (val: boolean) => void) => {

  useEffect(() => {
    getItemGroups(setGroup, setFetching)
  }, [])
}

export const useGetInventories = (
  setInventory: (data: InventoryProps[]) => void,
  setFetching: (val: boolean) => void) => {

  useEffect(() => {
    getInventories(setInventory, setFetching)
  }, [])
}
export const useGetSales = (
  setAllSales: (data: SalesProps[]) => void,
  setFetching: (val: boolean) => void) => {

  useEffect(() => {
    getSales(setAllSales, setFetching)
  }, [])
}

export const useGetShops = (
  setShops: (data: ShopProps[]) => void,
  setFetching: (val: boolean) => void) => {

  useEffect(() => {
    getShops(setShops, setFetching)
  }, [])
}

export const useGetCustomers = (
  setCustomers: (data: CustomerProps[]) => void,
  setFetching: (val: boolean) => void) => {

  useEffect(() => {
    getCustomers(setCustomers, setFetching)
  }, [])
}

export const useGetInvoice = (
  setInvoice: (data: invoiceType[]) => void,
  setFetching: (val: boolean) => void) => {

  useEffect(() => {
    getInvoice(setInvoice, setFetching)
  }, [])

}

export const useGetRoles = (
  setRoles: (data: roleType[]) => void,
  setFetching: (val: boolean) => void) => {

  useEffect(() => {
    getRoles(setRoles, setFetching)
  }, [setRoles, setFetching])

}