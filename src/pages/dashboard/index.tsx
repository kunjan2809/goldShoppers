import { FC } from 'react'
import Purchase from './components/purchases'
import SaleByShop from './components/saleByShop'
import SummaryData from './components/summaryData'
import TopSell from './components/topSellData'
import { Col, Row } from 'antd'

const Dashboard: FC = () => {

    return (
        <div>
            <SummaryData />
            <br />
            {/* <div className='dashboard-ui-st'> */}
            <Row gutter={20}>
                <Col span={15}>
                    <TopSell />
                    <br />
                    <Purchase />
                </Col>
                <Col span={9}>
                    <SaleByShop />
                </Col>
            </Row>
            {/* </div> */}
        </div>
    )
}


export default Dashboard