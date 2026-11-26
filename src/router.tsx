import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { FC } from "react"
import Login from "./pages/auth/login/Login"
import CheckUser from './pages/auth/check_user/CheckUser'
import Dashboard from './pages/dashboard'
import AuthRoute from './pages/auth/AuthRoute'
import User from './pages/users'
import Groups from './pages/groups'
import Items from './pages/items'
import UpdateUserPassword from './pages/auth/create_password/UpdateUserPassword'
import Shop from './pages/vendors'
import UserActivities from './pages/user_activity'
import InvoiceCreation from './pages/invoices/invoice_creation'
import Invoice from './pages/invoices'
import Register from './pages/auth/register/Register'
import Customer from './pages/customers'
import Roles from './pages/roles'
import Profile from './pages/profile'
import AddRole from './pages/roles/add_roles/AddRoles'
import ItemGroups from './pages/item_groups'
import PageNotFound from './pages/404/PageNotFound'
import AddItem from './pages/items/add_items/AddItems'
import AddCustomer from './pages/customers/add_customers/AddCustomers'
import AddGroup from "./pages/groups/add_group/AddGroup"
import Sale from './pages/sales'
import AddUser from './pages/users/add_user/AddUser'
import Sales from './pages/sales_data'
const Router: FC = () => {

  return <BrowserRouter>
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/check-user" element={<CheckUser />} />
      <Route path="/create-password" element={<UpdateUserPassword />} />

      <Route path="/" >
        <Route path="/" element={<AuthRoute permissionType="ALLOW"><Dashboard /></AuthRoute>} />
        <Route path="/groups" element={<AuthRoute permissionType="group"><Groups /></AuthRoute>} />
        <Route path="/items" element={<AuthRoute permissionType="inventory"><Items /></AuthRoute>} />
        <Route path="/item-groups" element={<AuthRoute permissionType="item_group"><ItemGroups /></AuthRoute>} />
        <Route path="/vendors" element={<AuthRoute permissionType="shop"><Shop /></AuthRoute>} />
        <Route path="/customers" element={<AuthRoute permissionType="customer"><Customer /></AuthRoute>} />
        <Route path="/invoices" element={<AuthRoute permissionType="DENIED"><Invoice /></AuthRoute>} />
        <Route path="/roles" element={<AuthRoute permissionType="DENIED"><Roles /></AuthRoute>} />
        <Route path="/users" element={<AuthRoute permissionType="DENIED"><User /></AuthRoute>} />
        <Route path="/user-activities" element={<AuthRoute permissionType="DENIED"><UserActivities /></AuthRoute>} />
        <Route path="/sale" element={<AuthRoute permissionType="ALLOW"><Sale /></AuthRoute>} />
        <Route path="/sales" element={<AuthRoute permissionType="ALLOW"><Sales /></AuthRoute>} />
        <Route path="/add-user" element={<AuthRoute permissionType="DENIED"><AddUser /></AuthRoute>} />
        <Route path="/profile" element={<AuthRoute permissionType="ALLOW"><Profile /></AuthRoute>} />
        <Route path="/add-role" element={<AuthRoute permissionType="DENIED"><AddRole /></AuthRoute>} />
        <Route path="/add-item" element={<AuthRoute permissionType="inventory"><AddItem /></AuthRoute>} />
        <Route path="/add-customer" element={<AuthRoute permissionType="customer"><AddCustomer /></AuthRoute>} />
        <Route path="/invoice-section" element={<AuthRoute permissionType="DENIED"><InvoiceCreation /></AuthRoute>} />
        <Route path="/add-group" element={<AuthRoute permissionType="group"><AddGroup /></AuthRoute>} />

      </Route>

      <Route path="*" element={<PageNotFound />} />
    </Routes>

  </BrowserRouter>
}

export default Router