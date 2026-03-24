import React from 'react'

function Home() {
    return (
        <div className='w-screen h-screen flex justify-center items-center'>
            <div className=''>

                <input type="email" id='email' className='block border-b-gray-950 border-2 text-2xl py-1.5 px-2.5 my-5 rounded-2xl' placeholder="Enter you email"  autoComplete='name'/>
                <input type="text" id='room' className='block border-b-gray-950 border-2 text-2xl py-1.5 px-2.5 my-5 rounded-2xl' placeholder='Enter room code' />
                <button className='bg-blue-500 border-b-gray-950 border-2 w-full text-2xl py-1.5 px-2.5 rounded-2xl '>Enter Room</button>
            </div>
        </div>
    )
}

export default Home