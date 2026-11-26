import { FC, ReactElement, useState, useEffect } from "react"
import { Button, Table } from 'antd';
import { DataProps } from "../utils/types";
import { Input } from 'antd';
import { Link } from "react-router-dom";
interface ContentLayoutProps {
    pageTitle: string
    addPage?: string
    setModalState?: (val: boolean) => void
    dataSource: any
    columns: DataProps[]
    fetching: boolean
    customName?: string
    extraButton?: ReactElement
    disableAddButton?: boolean
}

const ContentLayout: FC<ContentLayoutProps> = ({
    children,
    pageTitle,
    addPage,
    setModalState,
    dataSource,
    columns,
    fetching,
    customName,
    extraButton,
    disableAddButton
}) => {
    const { Search } = Input;
    const [data, setData] = useState<any>(dataSource)

    const handleButton = () => {
        if (!disableAddButton && pageTitle === "Invoice")
            return <> {extraButton} </>
        if (!disableAddButton && (pageTitle === "Role" || pageTitle === "Items" || pageTitle === "Customer" || pageTitle === 'Group' || pageTitle === 'User' || pageTitle === "Sales"))
            return <><Link to={addPage ?? "/"} ><Button className="btn-gold" type='primary'> Add {pageTitle}</Button></Link>{extraButton}</>
        if (!disableAddButton)
            return <><Button className="btn-gold" type='primary' onClick={() => setModalState && setModalState(true)}> Add {pageTitle}</Button> {extraButton} </>
    }


    const onSearch = (searchString: string) => {
        let filteredArr = dataSource.filter((record: any) => {
            let target: string = record.name ? record.name : record.shop_name ? record.shop_name : record.fullname
            return target.toLowerCase().includes(searchString.toLowerCase())
        })
        setData(filteredArr)
    }

    useEffect(() => {
        setData(dataSource)
    }, [dataSource])

    return (
        <>
            <div className="card">
                <div className="cardHeader">
                    <h1 className="headContent">{customName ? customName : `${pageTitle}s`}</h1>
                    <div className="rightContent">
                        <div className="searchInput">
                            <Search className="search-box" placeholder="input search text" allowClear onSearch={onSearch} enterButton />
                        </div>
                        {handleButton()}
                    </div>
                </div>

                <br />

                <Table
                    rowKey={"id"}
                    dataSource={data}
                    columns={columns}
                    loading={fetching} />
            </div>
            {children}
        </>
    )
}

export default ContentLayout