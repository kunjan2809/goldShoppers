import { FC, useState, useContext } from 'react'
import { axiosRequest, parseDateString } from '../../utils/functions';
import { ActivitiesUrl } from '../../utils/network';
import { useEffect } from 'react';
import ContentLayout from '../../components/ContentLayout';
import { DataProps } from '../../utils/types';
import { store } from '../../utils/store';

interface UserActivitiesProps {
  created_at: string
  name: string
  created_by: DataProps
  created_by_email?: string
  id: number
}

const UserActivities: FC = () => {

  const [fetching, setFetching] = useState(true)
  const [userActivities, setUserActivities] = useState<UserActivitiesProps[]>([])

  const { state: { user } } = useContext(store);
  const isAdmin = user?.is_superuser;

  const columns:any = [
    {
      title: 'Action',
      dataIndex: 'action',
      key: 'action',
    },
    {
      title: 'Performed By',
      dataIndex: 'fullname',
      key: 'fullname',
    },
    {
      title: 'Created At',
      dataIndex: 'created_at',
      key: 'created_at',
      render: (text: String, record: any) => parseDateString(record.created_at)
    },
  ];

  const getActivities = async () => {
    const response = await axiosRequest<{ results: UserActivitiesProps[] }>({
      url: ActivitiesUrl,
      hasAuth: true,
      showError: false
    })

    if (response) {
      const data = response.data.results
      setUserActivities(data)
      setFetching(false)
    }
  }

  useEffect(() => {
    getActivities()
  }, [])

  return (
    <>
      {(isAdmin) ? <>
      <ContentLayout
        pageTitle="User Activitie"
        dataSource={(userActivities as unknown) as DataProps[]}
        columns={columns}
        fetching={fetching}
        disableAddButton
      /></>:<></>}
    </>
  )
}


export default UserActivities