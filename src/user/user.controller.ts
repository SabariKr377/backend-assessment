import { PrismaClient } from "@prisma/client"
import { Request, Response } from "express"
import { createtoken } from "../utils/Token"
import { ACCESS_TOKEN_EXPIRES_IN, REFRESH_TOKEN_EXPIRES_IN } from "../utils/common.const"
import { Roles } from "../utils/role.enum"
import bcrypt from 'bcrypt';
import { getSecretForRole } from "../auth/jwt-strategy"
const prisma = new PrismaClient()

export const registerUser=async (req:Request,res:Response)=>{
   try{
    const{name,email,password,phone_number}=req.body
    const role = req.headers['role'] as string

    if(!email||!name||!password||!phone_number){
        return res.status(400).json({message:'all fields are required'});
    }

     const allowedRoles = Object.values(Roles) as string[]

     if (!role || !allowedRoles.includes(role)) {
        return res.status(400).json({ message: `role header is required and must be one of: ${allowedRoles.join(', ')}` });
    }

    const existingUser=await prisma.user.findFirst({where:{OR:[{email},{phone_number}]}})
    if(existingUser){
        return res.status(400).json({message:'user already existing'})
    }

     const roleRecord = await prisma.role.findUnique({ where: { role_name: role as any } })
    if (!roleRecord) {
        return res.status(500).json({ message: 'role not configured in database' })
    }

     const hashedPassword = await bcrypt.hash(password, 10)

   const create_user = await prisma.user.create({
      data: {
        name,
        email,
        password: hashedPassword,
        phone_number,
        roleId: roleRecord.role_id,
      },
      include: { role: true }
    })
    
   const payload = { user_id: create_user.user_id, role: create_user.role?.role_name }

    const ACCESS_TOKEN=createtoken(payload,process.env.JWT_USER_SECRET as string,ACCESS_TOKEN_EXPIRES_IN)

     return res.status(201).json({
      message: 'user created successfully',
      token: ACCESS_TOKEN,
      user: {
        user_id: create_user.user_id,
        name: create_user.name,
        email: create_user.email,
        phone_number: create_user.phone_number,
        role: create_user.role?.role_name,
      }
    })
   } catch (error) {
     return res.status(500).json({message:'internal server error'})
   }
}

export const Login=async (req:Request,res:Response)=>{
    try {
        const {email,phone_number,password}=req.body
        if(!password || (!email && !phone_number)){
            return res.status(400).json({message:'email or phone number and password are required'})
        }
        const findUser=await prisma.user.findFirst({
            where:{OR:[{email},{phone_number}]},
            select:{password:true,user_id:true}
        })
        if(!findUser){
            return res.status(400).json({message:'user not found'})
        }
         const isMatch = await bcrypt.compare(password, findUser.password)
        if (!isMatch) {
            return res.status(400).json({ message: 'invalid credentials' })
        }
        const payload={user_id:findUser.user_id}
        const ACCESS_TOKEN=createtoken(payload,process.env.JWT_USER_SECRET as string,ACCESS_TOKEN_EXPIRES_IN)
        const REFRESH_TOKEN=createtoken(payload,process.env.JWT_USER_SECRET as string,REFRESH_TOKEN_EXPIRES_IN)
        return res.status(200).json({message:'login successful', access_token:ACCESS_TOKEN,refresh_token:REFRESH_TOKEN})
    } catch (error) {
        return res.status(500).json({message:'internal server error'})
    }
}

export const registerGuest = async (req: Request, res: Response) => {
  try {
    const { name, email, password, phone_number } = req.body
    const role = req.headers['role'] as string

    if (!email || !name || !password || !phone_number) {
      return res.status(400).json({ message: 'all fields are required' })
    }

    const allowedRoles = Object.values(Roles) as string[]
    if (!role || !allowedRoles.includes(role)) {
      return res.status(400).json({ message: `role header is required and must be one of: ${allowedRoles.join(', ')}` })
    }

    const existingUser = await prisma.user.findFirst({ where: { OR: [{ email }, { phone_number }] } })
    if (existingUser) {
      return res.status(409).json({ message: 'user already existing' })
    }

    const roleRecord = await prisma.role.findUnique({ where: { role_name: role as any } })
    if (!roleRecord) {
      return res.status(500).json({ message: 'role not configured in database' })
    }

    const hashedPassword = await bcrypt.hash(password, 10)

    const create_user = await prisma.user.create({
      data: {
        name,
        email,
        password: hashedPassword,
        phone_number,
        roleId: roleRecord.role_id,
      },
      include: { role: true }
    })

    const payload = { user_id: create_user.user_id, role: create_user.role?.role_name }

    // sign with the secret matching the role actually registered
    const secretForRole = getSecretForRole(role) as string
    const ACCESS_TOKEN = createtoken(payload, secretForRole, ACCESS_TOKEN_EXPIRES_IN)

    return res.status(201).json({
      message: 'user created successfully',
      token: ACCESS_TOKEN,
      user: {
        user_id: create_user.user_id,
        name: create_user.name,
        email: create_user.email,
        phone_number: create_user.phone_number,
        role: create_user.role?.role_name,
      }
    })
  } catch (error) {
    return res.status(500).json({ message: 'internal server error' })
  }
}

	
export const GuestLogin = async (req: Request, res: Response) => {
  try {
    const { email, phone_number, password } = req.body

    if (!password || (!email && !phone_number)) {
      return res.status(400).json({ message: 'email or phone number and password are required' })
    }

    const findUser = await prisma.user.findFirst({
      where: { OR: [{ email }, { phone_number }] },
      include: { role: true }
    })

    if (!findUser) {
      return res.status(400).json({ message: 'user not found' })
    }

    const isMatch = await bcrypt.compare(password, findUser.password)
    if (!isMatch) {
      return res.status(400).json({ message: 'invalid credentials' })
    }

    const roleName = findUser.role?.role_name as string
    const secretForRole = getSecretForRole(roleName)

    if (!secretForRole) {
      return res.status(500).json({ message: 'role not configured correctly' })
    }

    const payload = { user_id: findUser.user_id, role: roleName }

    const ACCESS_TOKEN = createtoken(payload, secretForRole, ACCESS_TOKEN_EXPIRES_IN)
    const REFRESH_TOKEN = createtoken(payload, secretForRole, REFRESH_TOKEN_EXPIRES_IN)

    return res.status(200).json({
      message: 'login successful',
      access_token: ACCESS_TOKEN,
      refresh_token: REFRESH_TOKEN
    })
  } catch (error) {
    return res.status(500).json({ message: 'internal server error' })
  }
}