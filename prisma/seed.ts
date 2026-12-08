import { ensureTomatoStyles } from "../src/lib/tomato-styles";
import { prisma } from "../src/lib/prisma";

async function main() {
  await ensureTomatoStyles();
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
