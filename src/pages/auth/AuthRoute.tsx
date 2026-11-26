import { FC, useState, useContext, useEffect } from "react"
import { logout } from "../../utils/functions"
import { useAuth } from "../../utils/hooks"
import Layout from "../../components/Layout"
import { store } from "../../utils/store"
import { Spin } from "antd"

interface AuthProps {
    permissionType: string
}

const AuthRoute: FC<AuthProps> = ({ children, permissionType }) => {
    const [loading, setLoading] = useState(true)


    //User authentication
    useAuth({
        errorCallBack: () => {
            logout()
        },
        successCallBack: () => {
            setLoading(false)
        }
    })

    //Permissions states
    const { state: { user } } = useContext(store);
    const isAdmin = user?.is_superuser;
    const [isAllowed, setIsAllowed] = useState<boolean>(false);
    useEffect(() => {
        switch (permissionType) {
            case "ALLOW":       // Allow for all users
                setIsAllowed(true)
                break
            case "DENIED":      //Allow only for Superuser(Admin)
                isAdmin ? setIsAllowed(true) : setIsAllowed(false)
                break
            default:            //Check user permissions acording to role
                if (isAdmin) {
                    setIsAllowed(true)
                    break
                }
                user?.permissions?.forEach((item: any) => {
                    if (item[permissionType])
                        setIsAllowed(item[permissionType]?.view ?? false)
                })
                break
        }
    }, [user, permissionType, isAdmin])
    useEffect(() => {
    }, [isAllowed])
    if (loading) {
        return <div className="page-loader">
            <Spin />
        </div>
    }

    return (<>
        {isAllowed ? <Layout> {children} </Layout> : <h1>404 : Page not found</h1>}
    </>)
}

export default AuthRoute