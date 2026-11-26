import {Form, Select, Button} from "antd"
import Modal from "antd/lib/modal/Modal"
import {FC} from "react"
import { DataProps, FormModalProps, ShopProps } from "../../../../utils/types"

const {Option} = Select

interface SelectShopProps extends FormModalProps {
    shops:ShopProps[]
}

const SelectShop:FC<SelectShopProps> =  ({
    isVisible = false,
    onSuccessCallBack,
    onClose,
    shops
}) => {

    const [form] = Form.useForm();

    const onSubmit = async (values: DataProps) => {
        form.resetFields()
        onSuccessCallBack(values.shop_id as number)
    }

    return (
        <Modal 
            title="Select Vendor" 
            open={isVisible} 
            onCancel={onClose}
            footer={false}
            maskClosable={false}
            >
            <Form layout="vertical" onFinish={onSubmit} form={form}>
                <Form.Item 
                    label="Vendor"
                    name="shop_id"
                    >
                    <Select defaultValue="">
                        <Option value="">Select a vendor</Option>
                        {
                            shops.map(
                                (item, index) => 
                                <Option value={item.id} key={index}>{item.name}</Option>)
                        }
                    </Select>
                </Form.Item>
                <Form.Item>
                    <Button htmlType="submit" className="btn-gold" block>Submit</Button>
                </Form.Item>
            </Form>
        </Modal>
    )
}

export default SelectShop