import axios from 'axios';

const API_BASE_URL = 'https://english-1-l7zg.onrender.com';

// In React Native, standard Axios inherits the native networking cookie engine.
// 'withCredentials: true' ensures the OS saves the sessionid and csrftoken cookies.
// Standard configuration for React Native / Expo to work perfectly with Django on Render
export const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  timeout: 30000, // 30 second timeout for Render cold starts
  headers: {
    'Content-Type': 'application/x-www-form-urlencoded',
    'Accept': 'application/json, text/plain, */*'
  }
});

/**
 * Robustly fetches the CSRF token directly from the HTML source code 
 * with a multi-retry mechanism to handle Render's "sleeping" services (Cold Start).
 */
const getRobustCsrfToken = async (endpoint: string, attempts = 1): Promise<string> => {
  const MAX_ATTEMPTS = 5;
  try {
    const response = await api.get(endpoint);
    const html = response.data;
    const match = html.match(/name="csrfmiddlewaretoken"\s+value="([^"]+)"/);
    if (match && match.length > 1) {
      console.log(`[API] Successfully scraped CSRF Token for ${endpoint}`);
      return match[1];
    }
    console.warn(`[API] CSRF Token missing on ${endpoint} HTML (Possibly 503 error)`);
  } catch (error: any) {
    if (attempts < MAX_ATTEMPTS) {
      console.log(`[API] Waiting for Backend to wake up (Attempt ${attempts} of ${MAX_ATTEMPTS})...`);
      // Wait 5 seconds before retrying to give the server time to spin up
      await new Promise(resolve => setTimeout(resolve, 5000));
      return getRobustCsrfToken(endpoint, attempts + 1);
    }
    console.error(`[API] Network failure fetching CSRF from ${endpoint} after ${MAX_ATTEMPTS} attempts.`, error);
  }
  return '';
};

// ==========================================
// 1. LOGIN API - Content-Based Success Check
// ==========================================
export const userLoginAPI = async (loginid: string, password: string) => {
  const csrfToken = await getRobustCsrfToken('/UserLogin/');
  const params = new URLSearchParams();
  params.append('loginid', loginid);
  params.append('pswd', password);
  if (csrfToken) params.append('csrfmiddlewaretoken', csrfToken);

  const res = await api.post('/UserLoginCheck/', params.toString(), {
    headers: { 
      'X-CSRFToken': csrfToken, 
      'Referer': `${API_BASE_URL}/UserLogin/` 
    }
  });
  
  const finalUrl = res.request?.responseURL || res.request?._url || res.config.url || '';
  const htmlContent = res.data || '';

  // SUCCESS DETECTION:
  // 1. URL change (ideal case)
  // 2. Content check: Successful login usually displays "Dashboard", "Predict", or "Welcome"
  const isUrlSuccess = !finalUrl.includes('UserLoginCheck') && !finalUrl.includes('/UserLogin');
  const isContentSuccess = htmlContent.includes('Dashboard') || htmlContent.includes('Predict') || htmlContent.includes('Welcome');
  
  const isSuccess = isUrlSuccess || isContentSuccess;
  
  console.log(`[USER LOGIN] Final URL: ${finalUrl} | Content Success: ${isContentSuccess} | Total Success: ${isSuccess}`);
  return { success: isSuccess, data: res.data };
};


// ==========================================
// 2. ADMIN LOGIN API - Content-Based Success Check
// ==========================================
export const adminLoginAPI = async (loginid: string, password: string) => {
  const csrfToken = await getRobustCsrfToken('/AdminLogin/');
  const params = new URLSearchParams();
  params.append('loginid', loginid);
  params.append('pswd', password);
  if (csrfToken) params.append('csrfmiddlewaretoken', csrfToken);

  const res = await api.post('/AdminLoginCheck/', params.toString(), {
    headers: { 'X-CSRFToken': csrfToken, 'Referer': `${API_BASE_URL}/AdminLogin/` }
  });
  
  const finalUrl = res.request?.responseURL || res.request?._url || res.config.url || '';
  const htmlContent = res.data || '';

  // SUCCESS DETECTION:
  // 1. URL change
  // 2. Content check: Successful Admin Login displays "Admin Panel" or "Control Node"
  const isUrlSuccess = !finalUrl.includes('AdminLoginCheck') && !finalUrl.includes('/AdminLogin');
  const isContentSuccess = htmlContent.includes('Admin Panel') || htmlContent.includes('Dashboard') || htmlContent.includes('Control');
  
  const isSuccess = isUrlSuccess || isContentSuccess;
  
  console.log(`[ADMIN LOGIN] Final URL: ${finalUrl} | Content Success: ${isContentSuccess} | Total Success: ${isSuccess}`);
  return { success: isSuccess, data: res.data };
};


// ==========================================
// 3. SECURE REGISTRATION API
// ==========================================
export const userRegisterAPI = async (formData: any) => {
  const csrfToken = await getRobustCsrfToken('/UserRegister/');
  const params = new URLSearchParams();
  
  for (const key in formData) {
    if (Object.prototype.hasOwnProperty.call(formData, key)) {
      params.append(key, formData[key]);
    }
  }
  if (csrfToken) params.append('csrfmiddlewaretoken', csrfToken);

  const res = await api.post('/UserRegisterActions/', params.toString(), {
    headers: { 'X-CSRFToken': csrfToken, 'Referer': `${API_BASE_URL}/UserRegister/` }
  });
  
  const finalUrl = res.request?.responseURL || res.config.url || '';
  const htmlContent = res.data || '';
  
  const isUrlSuccess = !finalUrl.includes('UserRegisterAction') && !finalUrl.includes('/UserRegister');
  const isContentSuccess = htmlContent.includes('successfully registered') || htmlContent.includes('Account Created');
  
  const isSuccess = isUrlSuccess || isContentSuccess;
  
  let errorMessage = '';
  if (!isSuccess) {
    // 1. Prioritize the most common specific error message
    if (htmlContent.includes('Email or Mobile Already Exists')) {
        errorMessage = 'Email or Mobile Already Exists';
    } else {
        // 2. Look for dynamic error alerts strictly
        const errorMatch = htmlContent.match(/<div[^>]*class=["'][^"']*(?:alert-danger|alert-success)[^"']*["'][^>]*>([\s\S]*?)<\/div>/i) ||
                           htmlContent.match(/<ul[^>]*class=["']errorlist["'][^>]*>([\s\S]*?)<\/ul>/i) ||
                           htmlContent.match(/<li[^>]*>([\s\S]*?)<\/li>/i);
        
        if (errorMatch && errorMatch.length > 1) {
          // Clean up HTML tags and icons
          errorMessage = errorMatch[1].replace(/<[^>]*>/g, '').replace(/[\r\n\t]+/g, ' ').trim();
          // If we accidentally matched a huge chunk (like CSS or whole page), discard it
          if (errorMessage.length > 200) errorMessage = 'Unknown validation error';
        }
    }
  }

  return { success: isSuccess, data: res.data, error: errorMessage };
};


// ==========================================
// 4. 100% PERFECT PREDICTION API
// ==========================================
export const submitPredictionAPI = async (essayText: string) => {
  // Django typically mounts the prediction logic securely on standard Dashboard routes.
  // We first fetch the CSRF block so we are authorized to send data.
  const csrfToken = await getRobustCsrfToken('/prediction/'); 
  
  const params = new URLSearchParams();
  params.append('final_text', essayText); // Changed 'essay' to 'final_text' to match backend
  if (csrfToken) params.append('csrfmiddlewaretoken', csrfToken);

  const res = await api.post('/prediction/', params.toString(), {
    headers: { 
      'X-CSRFToken': csrfToken, 
      'Referer': `${API_BASE_URL}/prediction/` 
    }
  });

  const finalUrl = res.request?.responseURL || res.config.url || '';
  const htmlContent = res.data || '';
  
  // Prediction success detection: Usually returns a score or results table
  const isSuccess = htmlContent.includes('Score') || htmlContent.includes('Result') || htmlContent.includes('display-3');

  return { success: isSuccess, data: res.data };
};

/**
 * 5. ADMIN UTILITY FUNCTIONS
 * Scrape user list and trigger activation
 */
export const fetchRegisteredUsersAPI = async () => {
  try {
    const res = await api.get('/RegisterUsersView/');
    const html = res.data;
    const users: any[] = [];
    
    // Each row <tr> is a user
    const rowRegex = /<tr>([\s\S]*?)<\/tr>/gi;
    let match;
    
    while ((match = rowRegex.exec(html)) !== null) {
      const rowContent = match[1];
      
      // Extract ID (from Activate link: /ActivaUsers/?uid=X)
      const idMatch = rowContent.match(/\/ActivaUsers\/\?uid=(\d+)/i);
      // Extract Name (within <span class="fw-bold">)
      const nameMatch = rowContent.match(/<span class="fw-bold">([^<]+)<\/span>/i);
      // Extract LoginID (within <td class="text-muted">)
      const loginMatch = rowContent.match(/<td class="text-muted">([^<]+)<\/td>/i);
      // Extract Status (within <span class="badge-status">)
      const statusMatch = rowContent.match(/<span class="badge-status[^>]*>([^<]+)<\/span>/i);

      if (nameMatch) {
        users.push({
          uid: idMatch ? idMatch[1] : null,
          name: nameMatch[1].trim(),
          loginid: loginMatch ? loginMatch[1].trim() : 'Unknown',
          status: statusMatch ? statusMatch[1].trim() : 'Pending'
        });
      }
    }
    return users;
  } catch (error) {
    console.error('[API] Error fetching registered users:', error);
    return [];
  }
};

export const activateUserAPI = async (uid: string) => {
  try {
    // Simply GET the activation URL for that UID
    await api.get(`/ActivaUsers/?uid=${uid}`);
    return { success: true };
  } catch (error) {
    console.error('[API] Error activating user:', error);
    return { success: false };
  }
};
