const axios = require('axios');

const test = async () => {
  try {
    // 1. register user (might fail if email exists, that's fine, we can login)
    let cookie;
    try {
      const userRes = await axios.post('http://localhost:5000/api/auth/register', {
        name: 'Test User',
        email: 'test2@loop.com',
        password: 'password123'
      });
      cookie = userRes.headers['set-cookie'][0];
    } catch (e) {
      const loginRes = await axios.post('http://localhost:5000/api/auth/login', {
        email: 'test2@loop.com',
        password: 'password123'
      });
      cookie = loginRes.headers['set-cookie'][0];
    }
    
    // 2. create loop
    const res = await axios.post('http://localhost:5000/api/loops', {
      title: 'Test Loop',
      description: 'Test Desc',
      category: 'Fitness',
      durationDays: 30
    }, {
      headers: {
        Cookie: cookie
      }
    });
    
    console.log('Success:', res.data);
  } catch (error) {
    console.error('Error:', error.response ? error.response.data : error.message);
  }
};

test();

test();
