import { notification } from "antd"
import Axios, { AxiosResponse } from "axios"
import { tokenName } from "./data"
import { CustomerUrl, GroupUrl, InventoryUrl, InvoiceUrl, ItemGroupUrl, MeUrl, RoleUrl, ShopUrl, SalesUrl } from "./network"
import { AuthTokenType, CustomAxiosError, CustomerProps, DataProps, GroupProps, InventoryProps, InvoiceCreationProps, invoiceType, ItemGroupProps, roleType, SalesProps, ShopProps, UserType } from "./types"


export const getAuthToken = (): AuthTokenType | null => {
  const accessToken = localStorage.getItem(tokenName)
  if (!accessToken) {
    return null
  }
  return { Authorization: `Bearer ${accessToken}` }
}

export const logout = () => {
  localStorage.removeItem(tokenName)
  window.location.href = "/login"
}


export const authHandler = async (): Promise<UserType | null> => {
  const response = await axiosRequest<UserType>(
    { url: MeUrl, hasAuth: true, showError: false })

  if (response) {
    return response.data
  }

  return null
}

interface AxiosRequestProps {
  method?: 'get' | 'post' | 'patch' | 'delete',
  url: string,
  payload?: DataProps | FormData
  hasAuth?: boolean
  showError?: boolean
  errorObject?: {
    message: string,
    description?: string
  }
}

export const axiosRequest = async <T>({
  method = 'get',
  url,
  payload,
  hasAuth = false,
  errorObject,
  showError = true
}: AxiosRequestProps): Promise<AxiosResponse<T> | null> => {

  const headers = hasAuth ? getAuthToken() : {}

  const response = await Axios({
    method,
    url,
    data: payload,
    headers: { ...headers }
  }).catch(
    (e: CustomAxiosError) => {
      if (!showError) return
      notification.error({
        message: errorObject ?
          errorObject.message : "Operation Error",
        description: errorObject?.description ?
          errorObject.description : e.response?.data.error
      })
    }
  ) as AxiosResponse<T>

  if (response) {
    return response
  }

  return null
}

export const getGroups = async (
  setGroup: (data: GroupProps[]) => void,
  setFetching?: (val: boolean) => void
) => {
  const response = await axiosRequest<{ results: GroupProps[] }>({
    url: GroupUrl,
    hasAuth: true,
    showError: false
  })

  if (response) {
    const data = response.data.results.map(item => ({
      ...item, belongsTo: item.belongs_to ?
        item.belongs_to.name : "Not defined"
    }))
    setGroup(data)
    if (setFetching)
      setFetching(false)
  }
}

export const getItemGroups = async (
  setGroup: (data: ItemGroupProps[]) => void,
  setFetching?: (val: boolean) => void
) => {
  const response = await axiosRequest<{ results: ItemGroupProps[] }>({
    url: ItemGroupUrl,
    hasAuth: true,
    showError: false
  })

  if (response) {
    const data = response.data.results.map(item => ({
      ...item, belongsTo: item.belongs_to ?
        item.belongs_to.name : "Not defined"
    }))
    setGroup(data)
    if (setFetching)
      setFetching(false)
  }
}

export const getInventories = async (
  setGroup: (data: InventoryProps[]) => void,
  setFetching?: (val: boolean) => void
) => {
  const response = await axiosRequest<{ results: InventoryProps[] }>({
    url: InventoryUrl,
    hasAuth: true,
    showError: false
  })

  if (response) {
    const data = response.data.results.map(item => ({
      ...item, groupInfo: item?.group?.name,
      photoInfo: item.photo
    }))
    setGroup(data)
    setFetching && setFetching(false)
  }
}


export const getSales = async (
  setAllSales: (data: SalesProps[]) => void,
  setFetching?: (val: boolean) => void
) => {
  const response = await axiosRequest<{ results: SalesProps[] }>({
    url: SalesUrl,
    hasAuth: true,
    showError: false
  })

  if (response) {
    const data = response?.data?.results
    setAllSales(data ?? [])
    setFetching && setFetching(false)
  }
}


export const getShops = async (
  setShop: (data: ShopProps[]) => void,
  setFetching: (val: boolean) => void
) => {
  const response = await axiosRequest<{ results: ShopProps[] }>({
    url: ShopUrl,
    hasAuth: true,
    showError: false
  })

  if (response) {
    const data = response.data.results.map(
      (item) =>
        ({ ...item, created_by_email: (item.created_by.email as string) }))
    setShop(data)
    setFetching(false)
  }
}

export const getCustomers = async (
  setCustomers: (data: CustomerProps[]) => void,
  setFetching?: (val: boolean) => void
) => {
  const response = await axiosRequest<{ results: CustomerProps[] }>({
    url: CustomerUrl,
    hasAuth: true,
    showError: false
  })

  if (response) {
    const data = response.data.results.map(
      (item) =>
        ({ ...item, created_by_email: (item.created_by.email as string) }))
    setCustomers(data)
    setFetching && setFetching(false)
  }
}

export const getTotal = (invoiceData: InvoiceCreationProps[]) => {
  return invoiceData.reduce((sum: number, item: InvoiceCreationProps) => {
    sum += item.price * item.qty
    return sum
  }, 0)
}

export const getInvoice = async (
  setInvoice: (data: invoiceType[]) => void,
  setFetching: (val: boolean) => void
) => {
  const response = await axiosRequest<{ results: DataProps[] }>({
    url: InvoiceUrl,
    hasAuth: true,
    showError: false
  })

  if (response) {
    const data: invoiceType[] = response.data.results.map((item: any) => ({
      ...item,
      created_by_email: item.created_by.email,
      shop_name: item.shop.name,
      invoice_items: item.invoice_items.map((i: any) => ({
        id: i.id,
        price: i.amount,
        qty: i.quantity,
        item: i.item_name,
        total: i.amount * i.quantity
      }))
    }))

    setInvoice(data)
    setFetching(false)
  }
}

export const getRoles = async (
  setRoles: (data: roleType[]) => void,
  setFetching?: (val: boolean) => void
) => {
  const response = await axiosRequest<{ results: DataProps[] }>({
    url: RoleUrl,
    hasAuth: true,
    showError: false
  })

  if (response) {
    const data: roleType[] | any = response.data.results.map((item) => {
      return {
        id: item?.id,
        name: item?.name,
        permissions: item?.permissions ?? []
      }
    })

    setRoles(data)
    if (setFetching)
      setFetching(false)
  }
}

export const parseDateString = (date: string) => {
  let dateTimeArr = date.split("T")
  let parsedDate = dateTimeArr[0]
  let parsedTime = dateTimeArr[1].split('.')[0]
  return (`${parsedDate} (${parsedTime})`)
}

export const getGroupByID = async (id: string | number) => {
  const response = await axiosRequest({
    url: `${GroupUrl}/${id}`,
    hasAuth: true,
    showError: false
  })
  return response?.data
}

export const parseNumberHandler = (e: any) => {
  let num = e.target?.value;
  let length = num.toString().split('.')[1]?.length
  if (length > 2) {
    e.preventDefault();
  }
}

export const toggleFullSceen = (): void => {
  if (!document.fullscreenElement) {
    document.documentElement.requestFullscreen();
  } else {
    if (document.exitFullscreen) {
      document.exitFullscreen();
    }
  }
};

export const stopArrowMovement = (e: any) => {
  if (e.key === "ArrowUp" || e.key === "ArrowDown") {
    e.preventDefault()
    e.stopPropagation()
  }

}