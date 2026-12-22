import Container from "@/app/_components/container";
import { MoreStories } from "@/app/_components/more-stories";
import { Profile } from "@/app/_components/profile";
import { getAllPosts } from "@/lib/api";

export default function Index() {
  const allPosts = getAllPosts();

  return (
    <main className="pt-10 md:pt-20"> {/* ヘッダー固定分の余白を確保しつつ、記事を上に */}
      <Container>

        <div className="mb-16 md:mb-24">
          {allPosts.length > 0 && <MoreStories posts={allPosts} />}
        </div>

        {/* ページ下部のプロフィールセクション */}
        <Profile />
        
      </Container>
    </main>
  );
}