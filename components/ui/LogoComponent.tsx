import React from 'react'

const LogoComponent = ({ isDarkMode }: { isDarkMode: boolean }) => {
    return (
        <div className='hidden lg:block min-w-full relative z-[5000]'>
            <div className="flex items-center justify-center">
                <h1 className={`text-2xl font-bold ${isDarkMode ? 'text-white' : 'text-black'}`}>
                    ARISE
                </h1>
            </div>
        </div>
    )
}

export default LogoComponent
