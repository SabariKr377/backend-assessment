import path from 'path'
import fs from 'fs'
import multer from 'multer'



const uploadDir=path.join(__dirname,'../../uploads')
if(!fs.existsSync(uploadDir)){
    fs.mkdirSync(uploadDir,{recursive:true})
}

const Storage=multer.diskStorage({
    destination:(req,file,cb)=>{cb(null,uploadDir)},
    filename:(req,file,cb)=>{
        const uniqueName=  `${Date.now()}-${Math.round(Math.random() * 1e9)}${path.extname(file.originalname)}`;
        cb(null,uniqueName)
    }
})

