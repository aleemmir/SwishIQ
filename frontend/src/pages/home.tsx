import { useAuth } from '../contexts/authContext';
import { useNavigate } from 'react-router-dom';
import { Card } from "../components/ui/card";
import { BookCheckIcon, FileQuestionMarkIcon } from 'lucide-react';


const iconSize = 130;

export function Home() {
    const navigate = useNavigate();
    const { user, isAuthenticated } = useAuth();

    return (
        <div className='w-full flex flex-col flex-wrap justify-center items-center mt-6'>
            {isAuthenticated ? (
                <div className='text-[26px] font-bold tracking-wide'>{`Hi, ${user?.username}!`}</div>
            ): (
                <></>
            )}
            

            <div className=' flex flex-wrap justify-center items-center mt-12 gap-12'>
                <Card className='game-card' onClick={() => navigate('/quiz')}>
                    <div className='flex flex-col gap-4'>
                        <span className='game-name'>On The Clock</span>
                        <span className='game-description'>Get as many question right fast as possible</span>
                    </div>
                    <span className='col-start-2 flex justify-center'><BookCheckIcon size={iconSize}/></span> 
                </Card>

                <Card className='game-card' onClick={() => navigate('/guess')}>
                    <div className='flex flex-col gap-4'>
                        <span className='game-name'>Unmask The Star</span>
                        <span className='game-description'>Can you guess the mystery player quickly</span>
                    </div>
                    <span className='col-start-2 flex justify-center'><FileQuestionMarkIcon size={iconSize}/></span> 
                </Card>
            </div>
            
        </div>
    );
}
