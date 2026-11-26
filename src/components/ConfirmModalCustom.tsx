import { Button, Modal } from 'antd'
import React, { FC } from 'react'

interface ConfirmModalCustomProps {
    isConfirmModalOpen: boolean,
    setIsConfirmModalOpen?: (val: boolean) => void
    handleOk: () => void
    handleCancel: () => void
    modalTitle: string
    modalMessage: string
    btnTitle:string
    modalData?:any
}

const ConfirmModalCustom: FC<ConfirmModalCustomProps> = ({
    isConfirmModalOpen,
    handleOk,
    handleCancel,
    modalTitle,
    modalMessage,
    btnTitle
}) => {
    return (
        <Modal
            title={modalTitle}
            open={isConfirmModalOpen}
            onOk={handleOk}
            onCancel={handleCancel}
            forceRender={true}
            footer={[
                <Button key="back" onClick={handleCancel}>
                    Cancel
                </Button>,
                <Button key="submit" type="primary" onClick={handleOk} danger>
                    {btnTitle}
                </Button>
            ]}>
            
            <p>{modalMessage}</p>
        </Modal>
    )
}

export default ConfirmModalCustom