import { Modal, Button, Select } from 'antd'
import React, { FC, useState, useEffect } from 'react'
import { VlaueProps } from '../../../utils/types'
import { typeOptions } from '../utils/data'


interface TypeSelectionModalProps {
    open: boolean
    initialData: VlaueProps
    successCallback: (value: VlaueProps) => void
    cancelCallback: () => void
}

interface OpenSelectBoxProps {
    type: false
}

const TypeSelectionModal: FC<TypeSelectionModalProps> = ({
    open,
    initialData,
    successCallback,
    cancelCallback
}) => {

    //States
    const [value, setvalue] = useState<VlaueProps>(initialData)
    const [openSelectBox, setOpenSelectBox] = useState<OpenSelectBoxProps>({
        type: false
    })

    //Functions
    const onSelectFocus = (key: string) => {
        setOpenSelectBox(old => {
            return { ...old, [key]: true }
        })
    }

    const onSelectBlur = (key: string) => {
        setOpenSelectBox(old => {
            return { ...old, [key]: false }
        })
    }

    const onSelectChange = (key: string) => {
        setOpenSelectBox(old => {
            return { ...old, [key]: false }
        })
    }

    const onSelectKeyDown = (e: any, key: keyof OpenSelectBoxProps) => {
        if ((e.key === "Enter" || e.key === "ArrowDown") && openSelectBox[key] === false) {
            onSelectFocus(key);
        }
    }

    const onSelectClick = (e: any, key: any) => {
        e.stopPropagation()
        if (e.target?.className === 'ant-select-selection-item')
            onSelectFocus(key);
    }

    const onChangeHandler = (value: number | string, label: any, key: string) => {
        onSelectChange(key)
        setvalue(label)
        setTimeout(() => {
            successCallback(label)
        }, 0);
    }

    useEffect(() => {
        setvalue(initialData)
    }, [initialData])



    return (
        <>
            <Modal
                title="Select type"
                open={open}
                onOk={() => { successCallback(value) }}
                onCancel={() => { cancelCallback() }}
                className='type-modal'
                footer={false}
            >
                <Select
                    style={{
                        width: '50%'
                    }}
                    className='type-selection'
                    autoFocus
                    showSearch
                    placeholder="Select Type"
                    value={value.value ? value.value === '' ? null : value.value : null}
                    filterOption={(input: any, option: any) =>
                        (option?.label ?? '').toLowerCase().includes(input.toLowerCase())
                    }
                    optionFilterProp="children"
                    onChange={(value: string, label: any) => onChangeHandler(value, label, "type")}
                    onFocus={() => { onSelectFocus("type") }}
                    onBlur={() => { onSelectBlur("type") }}
                    onKeyDown={(e: any) => { onSelectKeyDown(e, 'type') }}
                    onClick={(e: any) => { onSelectClick(e, `type`) }}
                    open={openSelectBox['type']}
                    options={typeOptions}
                />
                <br /><br />

                <div className='type-selection-modal-btn'>
                    <Button className="cancel-btn" onClick={() => { cancelCallback() }}>Cancel</Button>
                    <Button htmlType="submit" type="primary" className="btn-gold" onClick={() => { successCallback(value) }}>Submit</Button>
                </div>
            </Modal>
        </>
    )
}

export default TypeSelectionModal