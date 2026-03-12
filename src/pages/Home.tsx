import { Layout } from "@/components/layout/Layout";
import { useUserRole } from "@/hooks/useUserRole";
import { BuilderHome } from "@/components/home/BuilderHomeView";
import { FunderHome } from "@/components/home/FunderHomeView";

export default function Home() {
  const { isBuilder } = useUserRole();
  return (
    <Layout>
      {isBuilder ? <BuilderHome /> : <FunderHome />}
    </Layout>
  );
}
