import { FC, useState, useContext } from 'react'
import AddUserForm from './components/AddUserForm';
import { axiosRequest, parseDateString } from '../../utils/functions';
import { UpdatePasswordUrl, UsersUrl } from '../../utils/network';
import { useEffect } from 'react';
import ContentLayout from '../../components/ContentLayout';
import { DataProps, ModalDataUsers } from '../../utils/types';
import { Delete, Edit, Reset } from '../../assets/svgs/svgs';
import { Button, Checkbox, Form, Input, Modal, notification } from 'antd';
import { store } from '../../utils/store';
import ConfirmModalCustom from '../../components/ConfirmModalCustom';
import { useNavigate } from 'react-router-dom';

interface UserProps {
  created_at: string
  email: string
  fullname: string
  is_active: string
  last_login: string
  role: string
  key?: number
  id: number
}

interface currentRecordProps {
  id: number,
  is_active?: any
  role?: string
}

const User: FC = () => {

  //User data states
  const [fetching, setFetching] = useState(true)
  const [users, setUsers] = useState<UserProps[]>([])

  //Update/add modal states
  const [modalState, setModalState] = useState(false)
  const [modalData, setModalData] = useState<ModalDataUsers>({})
  const [modalType, setModalType] = useState<String>("ADD")

  //Confirmation modal states - ACTIVATION
  const [isConfirmModalOpen, setIsConfirmModalOpen] = useState<boolean>(false);
  const [modalTitle, setModalTitle] = useState<string>("");
  const [modalMessage, setModalMessage] = useState<string>("");
  const [btnTitle, setBtnTitle] = useState<string>("");
  const [currentRecord, setCurrentRecord] = useState<currentRecordProps | null>(null);
  const [modalOwner, setModalOwner] = useState<string | null>(null);

  //Reset password modal
  const [form] = Form.useForm();
  const [modalStateResetPass, setModalStateResetPass] = useState<boolean>(false)
  const [resetPassRecordID, setResetPassRecordID] = useState<number | null>()
  const [loading, setLoading] = useState<boolean>(false)

  const navigate = useNavigate()
  const { state: { user } } = useContext(store);
  const isAdmin = user?.is_superuser;

  //Table functionalities
  let columns: any = [
    {
      title: 'ID',
      dataIndex: 'key',
      key: 'key',
    },
    {
      title: 'Email',
      dataIndex: 'email',
      key: 'email',
    },
    {
      title: 'Name',
      dataIndex: 'fullname',
      key: 'fullname',
    },
    {
      title: 'Last Login',
      dataIndex: 'last_login',
      key: 'last_login',
      render: (text: String, record: any) => parseDateString(record.created_at)
    },
    {
      title: 'Role',
      dataIndex: 'role',
      key: 'role',
    },
    {
      title: 'Created At',
      dataIndex: 'created_at',
      key: 'created_at',
      render: (text: String, record: any) => parseDateString(record.created_at)
    }
  ];
  if (isAdmin) {
    columns = [...columns, {
      title: 'Is Active',
      dataIndex: 'is_active',
      key: 'is_active',
      render: (text: String, record: any) => {
        return (<>
          <Checkbox checked={record.is_active === "true" ? true : false} onChange={(e: any) => changeUserActivation(e, record.id, record.is_active, record.role)}></Checkbox>
        </>)
      }
    }, {
      title: 'Actions',
      dataIndex: 'actions',
      key: 'actions',
      render: (text: String, record: any) => {
        return (<>
          <div className='action-ctrl'>
            <div className='edit-btn' onClick={() => updateData(record)} title="Edit"><span><Edit /></span></div>
            <div className='delete-btn'><span onClick={() => resetPassword(record.id)} title="Reset password"><Reset /></span></div>
            <div className='delete-btn'><span onClick={() => deleteData(record.id)} title="Delete"><Delete /></span></div>
          </div>
        </>)
      }
    }]
  } else {
    columns = [...columns, {
      title: 'Is Active',
      dataIndex: 'is_active',
      key: 'is_active',
    }]
  }

  const updateData = (record: any) => {
    // setModalData({
    //   userId: record.id,
    //   email: record.email,
    //   fullname: record.fullname,
    //   role: record.role,
    //   contact_no: record.contact_no,
    //   description: record.description
    // })

    navigate('/add-user', {
      state: {
        userId: record.id,
        email: record.email,
        fullname: record.fullname,
        role: record.role,
        contact_no: record.contact_no,
        description: record.description
      }
    }
    )
    setModalType("UPDATE");
    // setModalState(true);
  }

  const deleteData = async (id: number) => {
    setCurrentRecord({ id })
    setModalTitle("Are you sure?");
    setModalMessage("Are you really want to delete a user?")
    setBtnTitle("Delete")
    setModalOwner("DELETE")
    setIsConfirmModalOpen(true)
  }

  const changeUserActivation = (e: any, id: number, is_active: boolean, role: string) => {
    setCurrentRecord({ id, is_active, role })
    setModalTitle("Are you sure?")
    setModalMessage("Are you really want to chnage activation status of user?")
    setBtnTitle("Change")
    setModalOwner("ACTIVATION")
    setIsConfirmModalOpen(true)
  }

  const resetPassword = (id: number) => {
    setResetPassRecordID(id);
    setModalStateResetPass(true);
  }

  //Confirmation modal functionalities
  const handleOkActivation = async () => {
    setIsConfirmModalOpen(false)
    setFetching(true)

    const response = await axiosRequest({
      method: "patch",
      url: `${UsersUrl}/${currentRecord?.id}`,
      hasAuth: true,
      payload: { is_active: !(currentRecord?.is_active === "true"), role: currentRecord?.role ? currentRecord?.role : "" }
    })
    if (response) {
      notification.success({
        message: "Operation Success",
        description: "Activation status changed successfully"
      })
    }
    setCurrentRecord(null);
    setModalOwner(null)
    getUsers()
  }

  const handleOkDeleteUser = async () => {
    setIsConfirmModalOpen(false)
    setFetching(true)
    const response = await axiosRequest({
      method: "delete",
      url: `${UsersUrl}/${currentRecord?.id}`,
      hasAuth: true
    })

    if (response) {
      notification.success({
        message: "Operation Success",
        description: "User Deleted successfully"
      })
      onDeleteCustomer();
    }
    setCurrentRecord(null);
    setModalOwner(null)
    getUsers()
  }

  const handleCancel = () => {
    setIsConfirmModalOpen(false)
    setCurrentRecord(null);
  }

  //Reset password modal functionality

  const onResetpasswordSubmit = async (values: any) => {
    setLoading(true)
    const response = await axiosRequest({
      method: "post",
      url: UpdatePasswordUrl,
      hasAuth: true,
      payload: {
        user_id: `${resetPassRecordID}`,
        password: values.password,

      }
    })
    setLoading(false)
    if (response) {
      notification.success({
        message: "Operation Success",
        description: "Password changed successfully"
      })
      setResetPassRecordID(null)
      form.resetFields()
      setModalStateResetPass(false)
    }
  }

  //Data loading and fetching
  const onDeleteCustomer = () => {
    setFetching(true)
    getUsers();
  }

  const onCreateUser = () => {
    setModalState(false)
    setModalType("ADD")
    setFetching(true)
    getUsers()
  }

  const getUsers = async () => {
    const response = await axiosRequest<{ results: UserProps[] }>({
      url: UsersUrl,
      hasAuth: true,
      showError: false
    })

    if (response) {
      const data = response.data.results.map(
        (item) =>
          ({ ...item, key: item.id, is_active: item.is_active.toString() }))
      setUsers(data)
      setFetching(false)
    }
  }

  useEffect(() => {
    getUsers()
  }, [])

  useEffect(() => {
  }, [modalType])

  return (
    <>
      {(isAdmin) ?
        <>
          <ContentLayout
            pageTitle="User"
            addPage="/add-user"
            setModalState={setModalState}
            dataSource={(users as unknown) as DataProps[]}
            columns={columns}
            fetching={fetching}
          >
          </ContentLayout>
          {/* <AddUserForm
            initialData={modalData}
            modalType={modalType}
            onSuccessCallBack={onCreateUser}
            isVisible={modalState}
            onClose={() => {
              setModalState(false);
              setModalData({});
              setModalType("ADD")
            }}
          /> */}
          <ConfirmModalCustom
            isConfirmModalOpen={isConfirmModalOpen}
            handleOk={(modalOwner === "ACTIVATION") ? handleOkActivation : handleOkDeleteUser}
            handleCancel={handleCancel}
            modalTitle={modalTitle}
            modalMessage={modalMessage}
            btnTitle={btnTitle}
          />

          <Modal
            title="Reset Password"
            open={modalStateResetPass}
            onCancel={() => {
              setModalStateResetPass(false);
            }}
            footer={false}
            forceRender={true}
          >
            <Form layout="vertical" onFinish={onResetpasswordSubmit} form={form}>
              <Form.Item
                label="Password"
                name="password"
                rules={[{ required: true, message: 'Please input your password!' }]}
              >
                <Input placeholder="Password" type="password" />
              </Form.Item>
              <Form.Item
                label="Confirm Password"
                name="cpassword"
                dependencies={['password']}
                rules={[{ required: true, message: 'Please input your password confirmation!' },
                ({ getFieldValue }) => ({
                  validator(_, value) {
                    if (!value || getFieldValue('password') === value) {
                      return Promise.resolve();
                    }
                    return Promise.reject(new Error('The two passwords that you entered do not match!'));
                  },
                })]}
              >
                <Input placeholder="Confirm Password" type="password" />
              </Form.Item>
              <Form.Item className="form-control">
                <Button className="cancel-btn" onClick={() => { form.resetFields(); setModalStateResetPass(false) }}>Cancel</Button>
                <Button htmlType="submit" type="primary" className="btn-gold" loading={loading}>Submit</Button>
              </Form.Item>
            </Form>
          </Modal>
        </> : <></>}
    </>
  )
}


export default User