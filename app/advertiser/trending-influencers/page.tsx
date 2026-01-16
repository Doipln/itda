"use client"

import { TopHeader } from "@/components/top-header"
import { allInfluencers } from "@/lib/influencer-store"
import Link from "next/link"
import { Check, Users, HeartIcon, Instagram, BookOpen } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useState, useEffect } from "react"

export default function AdvertiserTrendingInfluencers() {
  const [favoriteIds, setFavoriteIds] = useState<string[]>([])

  useEffect(() => {
    const saved = localStorage.getItem("favorites")
    if (saved) {
      setFavoriteIds(JSON.parse(saved))
    }
  }, [])

  const toggleFavorite = (id: string) => {
    setFavoriteIds((prev) => {
      const updated = prev.includes(id) ? prev.filter((fId) => fId !== id) : [...prev, id]
      localStorage.setItem("favorites", JSON.stringify(updated))
      return updated
    })
  }

  const trendingInfluencers = allInfluencers.sort((a, b) => (b.averageLikes || 0) - (a.averageLikes || 0))

  const ProfileCard = ({ influencer }: { influencer: any }) => {
    const displayHashtags = influencer.hashtags.slice(0, 2)
    const remainingCount = influencer.hashtags.length - 2
    const hasAnyVerification = influencer.instagramVerified || influencer.blogVerified

    return (
      <div
        className="bg-transparent rounded-2xl overflow-hidden p-0 h-[230px] w-full"
        style={{ boxSizing: "border-box" }}
      >
        <div className="p-0 h-full">
          <Link href={`/influencers/${influencer.id}`}>
            <div className="relative h-full flex flex-col">
              <div className="w-full h-32 bg-white relative overflow-hidden rounded-t-2xl">
                <img
                  src={influencer.avatar || "/placeholder.svg"}
                  alt={influencer.name}
                  className="w-full h-full object-cover rounded-bl-lg rounded-br-lg"
                />
                <Button
                  variant="ghost"
                  size="icon"
                  className="absolute top-2 right-2 h-8 w-8 bg-white/5 hover:bg-white/10 rounded-full"
                  onClick={(e) => {
                    e.preventDefault()
                    e.stopPropagation()
                    toggleFavorite(influencer.id)
                  }}
                >
                  <HeartIcon
                    className={`w-4 h-4 ${
                      favoriteIds.includes(influencer.id)
                        ? "text-[#7b68ee] fill-[#7b68ee]"
                        : "text-gray-600 fill-gray-600"
                    }`}
                  />
                </Button>
                <div className="absolute bottom-2 left-2">
                  <span className="bg-white/90 text-[#7b68ee] font-semibold text-xs px-2 py-1 rounded-md">
                    {influencer.category}
                  </span>
                </div>
              </div>

              <div className="flex-1 p-2 flex flex-col justify-between">
                <div className="space-y-1">
                  <div className="flex items-center gap-1">
                    <h3 className="font-semibold text-sm leading-tight">{influencer.name}</h3>
                    {influencer.verified && (
                      <div className="w-4 h-4 bg-[#7b68ee] rounded-full flex items-center justify-center flex-shrink-0">
                        <Check className="w-2.5 h-2.5 text-white stroke-[4]" />
                      </div>
                    )}
                  </div>

                  {hasAnyVerification ? (
                    <>
                      <div className="flex items-center gap-4 text-xs leading-tight">
                        <span className="flex items-center gap-2 text-black font-semibold">
                          <Users className="w-3 h-3 flex-shrink-0 text-gray-400" />
                          <span className="text-sm">{influencer.followersDisplay}</span>
                        </span>
                        <span className="flex items-center gap-2 text-black font-semibold">
                          <HeartIcon className="w-3 h-3 flex-shrink-0 text-gray-400" />
                          <span className="text-sm">{influencer.averageLikes || influencer.engagement}</span>
                        </span>
                      </div>
                    </>
                  ) : (
                    <div className="flex flex-wrap gap-1 items-center">
                      {displayHashtags.map((tag, index) => (
                        <span key={index} className="text-xs text-blue-500 leading-tight">
                          {tag}
                        </span>
                      ))}
                      {remainingCount > 0 && (
                        <span className="text-xs text-blue-500 leading-tight">+{remainingCount}</span>
                      )}
                    </div>
                  )}
                </div>

                {hasAnyVerification && (
                  <div className="space-y-1">
                    <div className="flex flex-wrap gap-1 items-center">
                      {displayHashtags.map((tag, index) => (
                        <span key={index} className="text-xs text-blue-500 leading-tight">
                          {tag}
                        </span>
                      ))}
                      {remainingCount > 0 && (
                        <span className="text-xs text-blue-500 leading-tight">+{remainingCount}</span>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      {influencer.instagramVerified && <Instagram className="w-3.5 h-3.5 text-[#E1306C]" />}
                      {influencer.blogVerified && <BookOpen className="w-3.5 h-3.5 text-[#03C75A]" />}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-white">
      <TopHeader title="지금 핫한 인플루언서" showBack={true} showHeart={false} showNotifications={false} />

      <main className="px-4 pb-20">
        <div className="grid grid-cols-2 gap-3">
          {trendingInfluencers.map((influencer) => (
            <ProfileCard key={influencer.id} influencer={influencer} />
          ))}
        </div>
      </main>
    </div>
  )
}
