function Home({ onLogin, onSignup }) {
    return (
      <div>
        <button onClick={onLogin} style={buttonStyle}>Login</button>
        <button onClick={onSignup} style={buttonStyle}>Sign Up</button>
      </div>
    );
  }
  
  const buttonStyle = {
    margin: '10px',
    padding: '10px 20px',
    fontSize: '16px',
    cursor: 'pointer'
  };
  
  export default Home;
  