import { PrismaClient } from "@prisma/client"
import {  AdminPermission, GuestPermission, UserPermission } from "../utils/Roles.common"

const prisma = new PrismaClient()

async function main() {
  console.log("Step 1: Seeding permissions...")

  const allPermissions = [
    ...UserPermission,
    ...AdminPermission,
    ...GuestPermission
    
  ]

  for (const permission of allPermissions) {
    await prisma.permission.upsert({
      where: { name: permission },
      update: {},
      create: { name: permission },
    })
  }

  console.log("Step 2: Connecting permissions to existing roles...")

  // USER role
  await prisma.role.update({
    where: { role_name: "User" },
    data: {
      permissions: {
        connect: UserPermission.map((name) => ({ name })),
      },
    },
  })

  await prisma.role.update({
    where: { role_name: "Admin" },
    data: {
      permissions: {
        connect: AdminPermission.map((name) => ({ name })),
      },
    },
  })

  await prisma.role.update({
    where:{role_name:"Guest"},
    data:{
      permissions:{
        connect:GuestPermission.map((name)=>({name}))
      }
    }
  })

  console.log("Permission seeding complete")
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })