import {createContext,useContext,useEffect,useState} from 'react';import api from '../api';
const AuthContext=createContext(null);
export function AuthProvider({children}){const [user,setUser]=useState(null);const [loading,setLoading]=useState(true);useEffect(()=>{if(localStorage.getItem('medslot_token'))api.get('/auth/me').then(r=>setUser(r.data.user)).catch(()=>localStorage.removeItem('medslot_token')).finally(()=>setLoading(false));else setLoading(false);},[]);
async function login(email,password){const {data}=await api.post('/auth/login',{email,password});localStorage.setItem('medslot_token',data.token);setUser(data.user);return data.user;}
async function register(form){const {data}=await api.post('/auth/register',form);return data;}
function logout(){localStorage.removeItem('medslot_token');setUser(null);}
return <AuthContext.Provider value={{user,loading,login,register,logout}}>{children}</AuthContext.Provider>}
export const useAuth=()=>useContext(AuthContext);
