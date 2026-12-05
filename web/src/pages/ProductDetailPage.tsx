import { useParams } from 'react-router'

// Placeholder: reads ":slug" from the URL; the detail task loads the product
export default function ProductDetailPage() {
  const { slug } = useParams()

  return (
    <section>
      <h1 className="text-xl font-bold">Chi tiết sản phẩm</h1>
      <p className="mt-2 text-slate-500">
        slug trên URL: <code className="rounded bg-white px-1">{slug}</code>
      </p>
    </section>
  )
}
