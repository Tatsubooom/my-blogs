import Avatar from "./avatar";
import CoverImage from "./cover-image";
import DateFormatter from "./date-formatter";
import { PostTitle } from "@/app/_components/post-title";
import { type Author } from "@/interfaces/author";

type Props = {
  title: string;
  coverImage: string;
  date: string;
  author: Author;
};

export function PostHeader({ title, coverImage, date, author }: Props) {
  return (
    <div className="max-w-3xl">
      <PostTitle>{title}</PostTitle>
      <div className="mb-4 text-base text-slate-500 dark:text-slate-400 sm:text-lg">
        <DateFormatter dateString={date} />
      </div>
      {/* CoverImage は親の高さいっぱいに広がるので、16:9 の箱で高さを決める */}
      <div className="relative mb-8 aspect-video w-full overflow-hidden rounded-md md:mb-12">
        <CoverImage title={title} src={coverImage} />
      </div>
    </div>
  );
}
