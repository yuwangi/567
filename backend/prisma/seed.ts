import { PrismaClient } from '@prisma/client'
import * as bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  const password = await bcrypt.hash('123456', 10)

  // Create Teacher
  await prisma.user.upsert({
    where: { username: 'admin' },
    update: {},
    create: {
      username: 'admin',
      password,
      role: 'TEACHER',
    },
  })

  // Create Groups
  const groups = [
    { name: '第一组：智慧校园', className: '三年二班' },
    { name: '第二组：未来交通', className: '三年二班' },
    { name: '第三组：医疗助手', className: '三年三班' },
    { name: '第四组：环保卫士', className: '三年三班' },
    { name: '第五组：AI创作', className: '三年四班' }
  ]
  
  for (let i = 0; i < groups.length; i++) {
    const group = await prisma.group.upsert({
      where: { id: i + 1 },
      update: {
        className: groups[i].className
      },
      create: {
        name: groups[i].name,
        description: `${groups[i].name} 项目的路演展示`,
        className: groups[i].className,
      },
    })

    // Create multiple students for each group to satisfy "multiple student accounts" requirement
    for (let j = 1; j <= 3; j++) {
      await prisma.user.upsert({
        where: { username: `student${i + 1}_${j}` },
        update: {},
        create: {
          username: `student${i + 1}_${j}`,
          password,
          role: 'STUDENT',
          groupId: group.id,
        },
      })
    }
  }
  
  // Create a few general students who might not belong to any specific group initially
  for (let i = 1; i <= 2; i++) {
    await prisma.user.upsert({
      where: { username: `student_guest_${i}` },
      update: {},
      create: {
        username: `student_guest_${i}`,
        password,
        role: 'STUDENT',
        groupId: 1, // Default to group 1
      },
    })
  }

  console.log('Seeding finished.')
}

main()
  .then(async () => {
    await prisma.$disconnect()
  })
  .catch(async (e) => {
    console.error(e)
    await prisma.$disconnect()
    process.exit(1)
  })
