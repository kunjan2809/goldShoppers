import { FC, useEffect, useState, useContext, useMemo } from "react";
import Logo from "../assets/main-logo.png"
import User from "../assets/user.svg"
import { logout } from "../utils/functions";
import { Link, useLocation } from "react-router-dom"
import { DownOutlined } from '@ant-design/icons';
import { Dashboard, UserGroup, Sale, Sales_data, Inventory, Shop, Activities, Invoice, Customer, UserRole, Setting, HeaderMenu, Category, ItemGroup, Plus, GroupIcon, Account } from "../assets/svgs/svgs";
import { store } from "../utils/store";
import { Dropdown, Menu, Space } from "antd";
import AddGroupForm from "../pages/groups/components/AddGroupForm";
import AddVendorsForm from "../pages/vendors/components/AddVendorForm";
import { useNavigate } from 'react-router-dom'
import type { MenuProps } from 'antd';
import { PermissionProps } from "../utils/types";
import { SaleActionTypes, SaleStore } from "../utils/saleStore";
type MenuItem = Required<MenuProps>['items'][number];

interface PermissionsProps {
    group?: PermissionProps
    inventory?: PermissionProps
    shop?: PermissionProps
    customer?: PermissionProps
    item_group?: PermissionProps
}

interface MenuItemLabelProps {
    title: string
    button: boolean
    buttonLink?: string
    clickCallBack: () => void
}

const MenuItemLabel: FC<MenuItemLabelProps> = ({ title, button, buttonLink, clickCallBack }) => {
    const onClickHandler = (e: any) => {
        e.stopPropagation();
        clickCallBack()
    }
    return (
        <span className="sidebar-menu-item sidebar-menu-add">
            <span>{title}</span>
            <span className="sidebar-menu-add-icon" onClick={onClickHandler}>{button && <Plus />} </span>
        </span>
    )
}


const Layout: FC = ({ children }) => {

    const navigate = useNavigate()
    const location = useLocation()
    const [activePath, setActivePath] = useState<string>("/")
    const { state: { user } } = useContext(store);
    const { state: saleState } = useContext(SaleStore);
    const userName = user?.fullname;

    //Shortcut modal's states
    const [groupModalState, setGroupModalState] = useState<boolean>(false)
    const [vendorModalState, setVendorModalState] = useState<boolean>(false)

    //Permissions states
    const isAdmin = user?.is_superuser;
    const [permissions, setPermissions] = useState<PermissionsProps>({});
    useEffect(() => {
        user?.permissions?.forEach((item: any) => {
            Object.keys(item).forEach((key) => {
                setPermissions((old) => ({ ...old, [key]: item[key] }))
            })
        })
    }, [user])

    //Sidebar menu states
    const [openKeys, setOpenKeys] = useState<any>("");

    //Store 
    const { state, dispatch } = useContext(SaleStore)

    //Header items
    const userItems: MenuProps['items'] = [
        {
            label: <Link to="/profile"><p>Profile</p></Link>,
            key: '0',
        },
        {
            label: <p onClick={logout}>Logout</p>,
            key: '1',
        }
    ];

    const shortcutItems: MenuProps['items'] = [
        // {
        //     label: <p onClick={() => setGroupModalState(true)}>Add Group</p>,
        //     key: '0',
        // },
        {
            label: <Link to="/add-item"><p>Add Item</p></Link>,
            key: '1',
        },
        {
            label: <p onClick={() => setVendorModalState(true)}>Add Vendor</p>,
            key: '2',
        },
        {
            label: <Link to="/add-customer"><p>Add Customer</p></Link>,
            key: '3',
        },
        {
            label: <Link to="/invoice-section"><p>Add Invoice</p></Link>,
            key: '4',
        },
        {
            label: <Link to="/add-role"><p>Add Role</p></Link>,
            key: '5',
        },
        {
            label: <Link to="/add-user"><p>Add User</p></Link>,
            key: '6',
        }
    ];

    //Sidebar menu
    const getItem = (
        label: React.ReactNode,
        key: React.Key,
        icon?: React.ReactNode,
        children?: MenuItem[],
    ): MenuItem => {
        return { key, icon, children, label } as MenuItem;
    }

    /**
     *? [Dashboard, Item , Account, Invoices, Settings]
     *!    0          1        2       3         4  
     *  
     *  ITEM--------
     *? [Item, Group]
     *!   0      1
     *
     *  ACCOUNT--------
     *? [Groups, Vendors, Customers]
     *!    0        1          2
     * 
     *  SETTINGS--------
     *? [Roles, Users, User-Activities]
     *!    0       1         2
     */

    //-----Dashboard - Sales
    const items: MenuItem[] = [
        getItem('Dashboard', '', <Dashboard />),
        getItem('Sale', 'sale', <Sale />),
        getItem('Sales', 'sales', <Sales_data />),
    ];

    //-----Item Submenu
    let inventory: MenuItem[] = []
    if (permissions?.inventory?.view || isAdmin) {
        inventory.push(getItem(
            <MenuItemLabel
                title="Items"
                button={false}
                clickCallBack={() => {
                    navigate("/add-item")
                }} />,
            'items',
            <Inventory />
        ))
    }
    if (permissions?.item_group?.view || isAdmin) {
        inventory.push(getItem(
            <MenuItemLabel
                title="Groups"
                button={false}
                clickCallBack={() => {
                    setGroupModalState(true)
                }} />,
            'item-groups',
            <ItemGroup />))
    }
    if (inventory.length > 0) {
        items.push(getItem(<MenuItemLabel
            title="Items"
            button={true}
            clickCallBack={() => {
                navigate("/add-item")
            }} />, 'item-submenu', <Category />, inventory))
    }

    //-----Account Submenu
    let account: MenuItem[] = []
    if (permissions?.customer?.view || isAdmin) {
        account.push(getItem(
            <MenuItemLabel
                title="Customers"
                button={false}
                clickCallBack={() => {
                    navigate("/add-customer")
                }}
            />,
            'customers',
            <Customer />
        ))
    }
    if (permissions?.shop?.view || isAdmin) {
        account.push(getItem(
            <MenuItemLabel
                title="Vendors"
                button={false}
                clickCallBack={() => {
                    setVendorModalState(true)
                }} />,
            'vendors',
            <Shop />
        ))
    }
    if (permissions?.group?.view || isAdmin) {
        // account.push(getItem('Groups', 'groups', <GroupIcon />))
        account.push(getItem(
            <MenuItemLabel
                title="Groups"
                button={false}
                clickCallBack={() => {
                    navigate("/add-group")
                }}
            />,
            'groups',
            <GroupIcon />
        ))
    }

    if (account.length > 0) {
        items.push(getItem(
            <MenuItemLabel
                title="Account"
                button={true}
                clickCallBack={() => {
                    navigate("/add-customer")
                }}
            />, 'account', <Account />, account))
    }

    //-----Invoice and Settings Submenu (Only Admin)
    if (isAdmin) {
        items.push(
            getItem(
                <MenuItemLabel
                    title="Invoices"
                    button={true}
                    clickCallBack={() => {
                        navigate("/invoice-section")
                    }}
                />,
                'invoices',
                <Invoice />,
            ),
            getItem('Settings', 'settings', <Setting />, [
                getItem(
                    <MenuItemLabel
                        title="Roles"
                        button={true}
                        clickCallBack={() => {
                            navigate("/add-role")
                        }}
                    />,
                    'roles',
                    <UserRole />
                ),
                getItem(
                    <MenuItemLabel
                        title="Users"
                        button={true}
                        clickCallBack={() => {
                            navigate("/add-user")
                        }} />,
                    'users',
                    <UserGroup />
                ),
                getItem('User Activities', 'user-activities', <Activities />),
            ])
        )
    }

    const onMenuSelect = (values: any) => {
        navigate(`/${values.key}`)
    }

    const onOpenChange: MenuProps['onOpenChange'] = (keys) => {
        setOpenKeys(keys);
    };

    const toggleSidebar = () => {
        dispatch({ type: SaleActionTypes.TOGGLE_SIDEBAR })
    }

    //Location - Submenu activation
    useEffect(() => {
        let path = location.pathname?.slice(1)

        //Submenu
        if (path === "vendors" || path === "customers" || path === 'groups' || path === "add-customer") {
            onOpenChange(["account"])
        } else if (path === "roles" || path === "add-role" || path === "users" || path === "add-user" || path === "user-activities") {
            onOpenChange(["settings"])
        } else if (path === "items" || path === "add-item" || path === "item-groups") {
            onOpenChange(["item-submenu"])
        }

        //Menu-items
        if (path === "invoices" || path === "invoice-section") {
            setActivePath("invoices")
        } else if (path === "roles" || path === "add-role") {
            setActivePath("roles")
        } else if (path === "items" || path === "add-item") {
            setActivePath("items")
        } else if (path === "customers" || path === "add-customer") {
            setActivePath("customers")
        } else if (path === "users" || path === "add-user") {
            setActivePath("customers")
        } else {
            setActivePath(path)
        }
    }, [location])

    const quickNav = useMemo(() => {
        return (
            <>
                <AddVendorsForm
                    initialData={{}}
                    modalType={"ADD"}
                    onSuccessCallBack={() => { setVendorModalState(false) }}
                    isVisible={vendorModalState}
                    onClose={() => {
                        setVendorModalState(false);
                    }}
                />

                <AddGroupForm
                    onSuccessCallBack={() => { setGroupModalState(false) }}
                    isVisible={groupModalState}
                    onClose={() => setGroupModalState(false)}
                />

            </>
        )
    }, [vendorModalState, groupModalState])

    return <>
        <div className="layout">
            <div className={`header ${saleState.fullScreenMode ? "hide-header" : ""}`}>
                <div className="brand">
                    <Link to="/">
                        <img src={Logo} alt="logo" height='120' />
                    </Link>
                </div>
                <div className="quick-menu">
                    {
                        (isAdmin) && <Dropdown
                            className="pointer"
                            menu={{ items: [...shortcutItems] }}
                            trigger={['click']}>
                            <span>+  Quick Menu</span>
                        </Dropdown>
                    }
                </div>
                <div className="rightNav">
                    <Dropdown menu={{ items: [...userItems] }} trigger={['click']}>
                        <span className="pointer" onClick={(e) => e.preventDefault()}>
                            <Space>
                                <div className="userAvatar">
                                    <img src={User} alt="user" />
                                    <div>{userName}</div>
                                </div>
                                <DownOutlined />
                            </Space>
                        </span>
                    </Dropdown>
                </div>
            </div>
            <div className={`bodyHolder ${saleState.fullScreenMode ? "fullscreen-bodyHolder" : ""}`}>
                <div className={"sideBar sidebar-toggle"}>
                    {/* SIDEBAR MENU */}
                    <Menu
                        selectedKeys={[`${activePath}`]}
                        mode="inline"
                        items={items}
                        inlineCollapsed={state.sidebarCollapse}
                        inlineIndent={18}
                        // onSelect={onMenuSelect}
                        onClick={onMenuSelect}
                        openKeys={openKeys}
                        onOpenChange={onOpenChange}
                        className="sidebar-menu"
                    />
                    <div className="header-sidebar-icon" onClick={() => toggleSidebar()}>
                        <HeaderMenu />
                    </div>
                </div>
                <div className="mainContent">
                    {children}
                </div>
            </div>
        </div>

        {/* Shortcut button modal */}
        {
            (isAdmin) && quickNav
        }
    </>
}

export default Layout