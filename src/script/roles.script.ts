import { PrismaClient } from "@prisma/client";

const prisma=new PrismaClient()

async function main(){
    await prisma.role.upsert({
        where:{role_name:"User"},
        update:{},
        create:{role_name:"User"}
    });
    await prisma.role.upsert({
        where:{role_name:"Admin"},
        update:{},
        create:{role_name:"Admin"}
    });
    await prisma.role.upsert({
        where:{role_name:"Guest"},
        update:{},
        create:{role_name:"Guest"}
    });
}

main()
.then(()=> console.log("Role seeded"))
.catch((e)=> console.log(e))
.finally(()=> prisma.$disconnect());