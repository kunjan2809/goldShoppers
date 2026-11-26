import { Button } from 'antd'
import React, { FC } from 'react'
import { Link } from 'react-router-dom'

const PageNotFound: FC = () => {
    return (
        <>
            <div className="error-container">
                <div className='error-404'>
                    <div className='title'>
                        <h3>404</h3>
                        <p>OOPS! PAGE NOT FOUND</p>
                    </div>
                    <div className='body'>
                        <p>Sorry, the page you are looking for does not exist. Click below button if you want to navigate to home page.</p>
                        <Link to="/"><Button className='btn-gold'>Return Home</Button></Link>
                    </div>
                </div>
            </div>
        </>
    )
}

export default PageNotFound