import React, { useState } from 'react';

function Example() {
    const [count, setCount] = useState(0);

    return (
        <div style={{
            maxWidth: '600px',
            margin: '50px auto',
            padding: '20px',
            textAlign: 'center',
            fontFamily: 'Arial, sans-serif'
        }}>
            <h1 style={{ color: '#3490dc' }}>React with Laravel Mix</h1>
            <p>You're using React without Vite!</p>
            
            <div style={{
                margin: '30px 0',
                padding: '20px',
                backgroundColor: '#f8f9fa',
                borderRadius: '8px'
            }}>
                <h2>Counter Example</h2>
                <p style={{ fontSize: '2em', margin: '10px 0' }}>{count}</p>
                <button 
                    onClick={() => setCount(count + 1)}
                    style={{
                        backgroundColor: '#3490dc',
                        color: 'white',
                        border: 'none',
                        padding: '10px 20px',
                        borderRadius: '5px',
                        cursor: 'pointer',
                        marginRight: '10px'
                    }}
                >
                    Increment
                </button>
                <button 
                    onClick={() => setCount(count - 1)}
                    style={{
                        backgroundColor: '#6c757d',
                        color: 'white',
                        border: 'none',
                        padding: '10px 20px',
                        borderRadius: '5px',
                        cursor: 'pointer'
                    }}
                >
                    Decrement
                </button>
            </div>
        </div>
    );
}

export default Example;
