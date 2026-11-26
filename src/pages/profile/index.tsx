import React, { useContext } from 'react'
import { parseDateString } from '../../utils/functions';
import { store } from '../../utils/store';

function Profile() {

    //Profile info import
    const { state: { user } } = useContext(store);

    return (
        <>
            <div className="card">
                <div className="cardHeader">
                    <h1 className="headContent">Profile</h1>
                </div>
                <br />
                <div className='Profile-body'>
                    <div className='profile-data-container'>
                        <div className='profile-data'>
                            <span className='data-title'>Name</span>
                            <span className='data-value'>{user?.fullname}</span>
                        </div>
                        <div className='profile-data'>
                            <span className='data-title'>Email</span>
                            <span className='data-value'>{user?.email}</span>
                        </div>
                        <div className='profile-data'>
                            <span className='data-title'>Contact No.</span>
                            <span className='data-value'>{user?.contact_no}</span>
                        </div>
                        <div className='profile-data'>
                            <span className='data-title'>Role</span>
                            <span className='data-value'>{user?.role}</span>
                        </div>
                        <div className='profile-data'>
                            <span className='data-title'>Status</span>
                            <span className='data-value'>{(user?.is_active)?"Active":"Deactivate"}</span>
                        </div>
                        <div className='profile-data'>
                            <span className='data-title'>Last login</span>
                            <span className='data-value'>{ user?.last_login?parseDateString(user?.last_login):""}</span>
                        </div>
                    </div>
                </div>
            </div>
        </>
    )
}

export default Profile