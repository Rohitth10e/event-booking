import asyncHandler from '../middlewares/asyncHandler.js';
import * as authService from '../services/auth.service.js';

export const register = asyncHandler(async (req, res)=>{
    const {name, email, password, role} = req.body;

    if (!name || !email || !password) {
        return res.status(400).json({ message: "Name, email and password are required" });
    }

    const user = await authService.registerUser({ name, email, password, role });

    res.status(201).json({ user });
});

export const login = asyncHandler(async (req, res)=>{
    const {email, password} = req.body;
    if (!email || !password) {
        return res.status(400).json({ message: "Email and password are required" });
    }

    const result = await authService.loginUser({ email, password });

    res.status(200).json(result);
});