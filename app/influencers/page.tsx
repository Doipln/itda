"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { TopHeader } from "@/components/top-header"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Carousel, CarouselContent, CarouselItem, type CarouselApi } from "@/components/ui/carousel"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import {
  Check,
  Users,
  Search,
  HeartIcon,
  Grid3X3,
  List,
  SlidersHorizontal,
  ChevronDown,
  Instagram,
  BookOpen,
} from "lucide-react"
import { Drawer, DrawerContent, DrawerFooter, DrawerClose, DrawerHeader, DrawerTitle } from "@/components/ui/drawer"
import { allInfluencers } from "@/lib/influencer-store"
import { calculateInfluencerProfileCompletion } from "@/lib/profile-completion"

const recommendedInfluencers = allInfluencers.slice(0, 4)

const categories = [
  "베이비·키즈",
  "뷰티·화장품",
  "패션·잡화",
  "푸드·외식",
  "간편식·배달",
  "리빙·인테리어",
  "반려동물",
  "숙박·여행",
  "헬스·피트니스",
  "취미·여가",
  "테크·가전",
  "기타",
]

const followerRanges = [
  { label: "1천 이하", min: 0, max: 1000 },
  { label: "1천 이상 1만 이하", min: 1000, max: 10000 },
  { label: "1만 이상 10만 이하", min: 10000, max: 100000 },
  { label: "10만 이상 100만 이하", min: 100000, max: 1000000 },
  { label: "100만 이상", min: 1000000, max: Number.POSITIVE_INFINITY },
]

export default function InfluencersPage() {
  const pathname = usePathname()
  const router = useRouter()
  const [isInfluencerMode, setIsInfluencerMode] = useState(false)
  const [influencerProfileCompletion, setInfluencerProfileCompletion] = useState(0)
  const [isInfluencerProfileComplete, setIsInfluencerProfileComplete] = useState(false)
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedCategories, setSelectedCategories] = useState<string[]>([])
  const [selectedFollowerRanges, setSelectedFollowerRanges] = useState<string[]>([])
  const [verificationStatus, setVerificationStatus] = useState<string[]>([])
  const [quickInstagramFilter, setQuickInstagramFilter] = useState(false)
  const [quickBlogFilter, setQuickBlogFilter] = useState(false)
  const [isFilterOpen, setIsFilterOpen] = useState(false)
  const [isSortOpen, setIsSortOpen] = useState(false)
  const [sortBy, setSortBy] = useState("추천 순")
  const [tempSortBy, setTempSortBy] = useState("추천 순")
  const [viewMode, setViewMode] = useState<"grid" | "horizontal">("grid")
  const [bannerApi, setBannerApi] = useState<CarouselApi>()
  const [currentBannerSlide, setCurrentBannerSlide] = useState(0)
  const [favoriteIds, setFavoriteIds] = useState<number[]>([])
  const [filteredInfluencers, setFilteredInfluencers] = useState(allInfluencers)

  const sortOptions = [
    { label: "추천 순", value: "recommended" },
    { label: "팔로워 순", value: "followers" },
    { label: "참여도 순", value: "engagement" },
    { label: "평균 좋아요 순", value: "averageLikes" },
  ]

  const bannerAds = [
    {
      id: 1,
      title: "새로운 브랜드 캠페인",
      subtitle: "지금 참여하고 특별 혜택을 받아보세요",
      backgroundColor: "bg-[#7b68ee]",
      textColor: "text-white",
    },
    {
      id: 2,
      title: "인플루언서 특별 할인",
      subtitle: "프리미엄 서비스 30% 할인 혜택",
      backgroundColor: "bg-[#7b68ee]",
      textColor: "text-white",
    },
    {
      id: 3,
      title: "협업 기회 확대",
      subtitle: "더 많은 브랜드와 연결되세요",
      backgroundColor: "bg-[#7b68ee]",
      textColor: "text-white",
    },
  ]

  const handleCategoryChange = (category: string, checked: boolean) => {
    if (checked) {
      setSelectedCategories([...selectedCategories, category])
    } else {
      setSelectedCategories(selectedCategories.filter((c) => c !== category))
    }
  }

  const handleFollowerRangeChange = (range: string, checked: boolean) => {
    if (checked) {
      setSelectedFollowerRanges([...selectedFollowerRanges, range])
    } else {
      setSelectedFollowerRanges(selectedFollowerRanges.filter((r) => r !== range))
    }
  }

  const clearFilters = () => {
    setSelectedCategories([])
    setSelectedFollowerRanges([])
    setVerificationStatus([])
  }

  const handleSortApply = () => {
    setSortBy(tempSortBy)
    setIsSortOpen(false)
  }

  const toggleFavorite = (influencerId: number) => {
    const newFavorites = favoriteIds.includes(influencerId)
      ? favoriteIds.filter((id) => id !== influencerId)
      : [...favoriteIds, influencerId]

    setFavoriteIds(newFavorites)
    localStorage.setItem("favorites", JSON.stringify(newFavorites))
  }

  const ProfileCard = ({
    influencer,
    isHorizontal = false,
    isRecommended = false,
    isGridMode = false,
  }: { influencer: any; isHorizontal?: boolean; isRecommended?: boolean; isGridMode?: boolean }) => {
    const [instagramVerified, setInstagramVerified] = useState(influencer.instagramVerified)
    const [blogVerified, setBlogVerified] = useState(influencer.blogVerified)

    useEffect(() => {
      if (influencer.id === 999) {
        const verificationData = localStorage.getItem("influencerVerification")
        if (verificationData) {
          const verification = JSON.parse(verificationData)
          setInstagramVerified(verification.instagramVerified || false)
          setBlogVerified(verification.blogVerified || false)
        }
      } else {
        // Use original data from props for other influencers
        setInstagramVerified(influencer.instagramVerified)
        setBlogVerified(influencer.blogVerified)
      }
    }, [influencer.id, influencer.instagramVerified, influencer.blogVerified])

    const displayHashtags = influencer.hashtags.slice(0, 2)
    const remainingCount = influencer.hashtags.length - 2

    console.log("[v0] ProfileCard influencer:", {
      id: influencer.id,
      name: influencer.name,
      instagramVerified,
      blogVerified,
    })

    const hasAnyVerification = instagramVerified || blogVerified

    if (isHorizontal && viewMode === "horizontal" && !isRecommended) {
      return (
        <div className="bg-transparent rounded-2xl overflow-hidden p-0 w-full h-32">
          <div className="p-0 h-full">
            <Link href={`/influencers/${influencer.id}`}>
              <div className="flex h-full">
                <div className="aspect-square h-full bg-white relative overflow-hidden rounded-l-2xl flex-shrink-0 p-3">
                  <img
                    src={influencer.avatar || "/placeholder.svg"}
                    alt={influencer.name}
                    className="w-full h-full object-cover rounded-lg"
                  />
                </div>

                <div className="flex-1 p-4 flex flex-col justify-between relative">
                  {!isInfluencerMode && (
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
                  )}

                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <h3 className="font-semibold text-sm leading-tight">{influencer.name}</h3>
                      {influencer.verified && (
                        <div className="w-5 h-5 bg-[#7b68ee] rounded-full flex items-center justify-center flex-shrink-0">
                          <Check className="w-3 h-3 text-white stroke-[4]" />
                        </div>
                      )}
                    </div>

                    {hasAnyVerification && (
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
                    )}

                    <div className="flex flex-wrap gap-2 items-center">
                      {displayHashtags.slice(0, 2).map((tag, index) => (
                        <span key={index} className="text-xs text-blue-500 leading-tight">
                          {tag}
                        </span>
                      ))}
                      {influencer.hashtags.length > 2 && (
                        <span className="text-xs text-blue-500 leading-tight">+{remainingCount}</span>
                      )}
                    </div>

                    {(instagramVerified || blogVerified) && (
                      <div className="flex items-center gap-2 mt-1">
                        {instagramVerified && (
                          <>
                            {console.log("[v0] Showing Instagram icon for", influencer.name)}
                            <Instagram className="w-3.5 h-3.5 text-[#E1306C]" />
                          </>
                        )}
                        {blogVerified && (
                          <>
                            {console.log("[v0] Showing Blog icon for", influencer.name)}
                            <BookOpen className="w-3.5 h-3.5 text-[#03C75A]" />
                          </>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </Link>
          </div>
        </div>
      )
    }

    if (isRecommended) {
      return (
        <div className="bg-transparent rounded-2xl overflow-hidden p-0 min-w-[160px] w-[160px] h-[230px]">
          <div className="p-0 h-full">
            <Link href={`/influencers/${influencer.id}`}>
              <div className="relative h-full flex flex-col">
                <div className="w-full aspect-[6/5] bg-white relative overflow-hidden rounded-t-2xl">
                  <img
                    src={influencer.avatar || "/placeholder.svg"}
                    alt={influencer.name}
                    className="w-full h-full object-cover rounded-bl-lg rounded-br-lg"
                  />
                  {!isInfluencerMode && (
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
                  )}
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

                    {!hasAnyVerification && (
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

                    {hasAnyVerification && (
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
                    )}
                  </div>

                  {hasAnyVerification && (
                    <div className="flex flex-wrap gap-1 items-center mt-1 mb-1">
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

                  {(instagramVerified || blogVerified) && (
                    <div className="flex items-center gap-2 mt-1">
                      {instagramVerified && (
                        <>
                          {console.log("[v0] Showing Instagram icon for", influencer.name)}
                          <Instagram className="w-3.5 h-3.5 text-[#E1306C]" />
                        </>
                      )}
                      {blogVerified && (
                        <>
                          {console.log("[v0] Showing Blog icon for", influencer.name)}
                          <BookOpen className="w-3.5 h-3.5 text-[#03C75A]" />
                        </>
                      )}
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
      <div
        className={`bg-transparent rounded-2xl overflow-hidden p-0 ${
          isGridMode ? "w-full" : "min-w-[160px] w-[160px]"
        } ${isHorizontal ? "min-w-[200px] w-[200px]" : ""}`}
        style={{ boxSizing: "border-box", margin: 0 }}
      >
        <div className="p-0 h-full">
          <Link href={`/influencers/${influencer.id}`}>
            <div className="relative h-full flex flex-col">
              <div className="w-full aspect-[6/5] bg-white relative overflow-hidden rounded-t-2xl">
                <img
                  src={influencer.avatar || "/placeholder.svg"}
                  alt={influencer.name}
                  className="w-full h-full object-cover rounded-bl-lg rounded-br-lg"
                />
                {!isInfluencerMode && (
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
                )}
                <div className="absolute bottom-2 left-2">
                  <span className="bg-white/90 text-[#7b68ee] font-semibold text-xs px-1.5 py-0.5 rounded-md">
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

                  {!hasAnyVerification && (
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

                  {hasAnyVerification && (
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
                  )}
                </div>

                {hasAnyVerification && (
                  <div className="flex flex-wrap gap-1 items-center mt-1 mb-1">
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

                {(instagramVerified || blogVerified) && (
                  <div className="flex items-center gap-2 mt-1">
                    {instagramVerified && (
                      <>
                        {console.log("[v0] Showing Instagram icon for", influencer.name)}
                        <Instagram className="w-3.5 h-3.5 text-[#E1306C]" />
                      </>
                    )}
                    {blogVerified && (
                      <>
                        {console.log("[v0] Showing Blog icon for", influencer.name)}
                        <BookOpen className="w-3.5 h-3.5 text-[#03C75A]" />
                      </>
                    )}
                  </div>
                )}
              </div>
            </div>
          </Link>
        </div>
      </div>
    )
  }

  useEffect(() => {
    const userMode = localStorage.getItem("user_mode")
    const influencerMode = userMode === "influencer" || localStorage.getItem("influencer_mode") === "true"
    setIsInfluencerMode(influencerMode)

    if (influencerMode) {
      const completion = calculateInfluencerProfileCompletion()
      setInfluencerProfileCompletion(completion)
      setIsInfluencerProfileComplete(completion === 100)
    }

    const savedFavorites = localStorage.getItem("favorites")
    if (savedFavorites) {
      try {
        setFavoriteIds(JSON.parse(savedFavorites))
      } catch {
        // Ignore if parsing fails
      }
    }
  }, [])

  useEffect(() => {
    const handleFocus = () => {
      const userMode = localStorage.getItem("user_mode")
      const influencerMode = userMode === "influencer" || localStorage.getItem("influencer_mode") === "true"
      setIsInfluencerMode(influencerMode)

      if (influencerMode) {
        const completion = calculateInfluencerProfileCompletion()
        setInfluencerProfileCompletion(completion)
        setIsInfluencerProfileComplete(completion === 100)
      }
    }

    window.addEventListener("focus", handleFocus)
    return () => window.removeEventListener("focus", handleFocus)
  }, [isInfluencerMode])

  useEffect(() => {
    if (!bannerApi) {
      return
    }

    bannerApi.on("select", () => {
      setCurrentBannerSlide(bannerApi.selectedScrollSnap())
    })

    const interval = setInterval(() => {
      if (bannerApi.canScrollNext()) {
        bannerApi.scrollNext()
      } else {
        bannerApi.scrollTo(0)
      }
    }, 4000)

    return () => {
      clearInterval(interval)
    }
  }, [bannerApi])

  useEffect(() => {
    let displayInfluencers = allInfluencers

    console.log("[v0] isInfluencerMode:", isInfluencerMode)

    if (isInfluencerMode) {
      const username = localStorage.getItem("username") || localStorage.getItem("influencer_nickname") || "내 프로필"
      const avatar = localStorage.getItem("user_avatar") || "/placeholder.svg"
      const category = localStorage.getItem("influencer_category") || "뷰티"
      const bio = localStorage.getItem("influencer_bio") || "프로필 소개를 입력해주세요"
      const instagramId = localStorage.getItem("influencer_instagram_id") || ""
      const instagramFollowers = localStorage.getItem("influencer_instagram_followers") || "1500"
      const instagramAvgLikes = localStorage.getItem("influencer_instagram_avg_likes") || "250"
      const hashtags = JSON.parse(localStorage.getItem("influencer_profile_hashtags") || "[]")

      // Read verification status
      const verificationData = localStorage.getItem("influencerVerification")
      let instagramVerified = false
      let blogVerified = false
      if (verificationData) {
        const verification = JSON.parse(verificationData)
        instagramVerified = verification.instagramVerified || false
        blogVerified = verification.blogVerified || false
      }

      const currentUserProfile = {
        id: 999,
        name: username,
        avatar: avatar,
        category: category,
        followers: instagramFollowers,
        followersDisplay:
          Number.parseInt(instagramFollowers) >= 1000
            ? `${(Number.parseInt(instagramFollowers) / 1000).toFixed(1)}천`
            : instagramFollowers,
        engagement: "8.5%",
        averageLikes: instagramAvgLikes,
        hashtags: hashtags.length > 0 ? hashtags : ["#프로필"],
        verified: true,
        instagramVerified: instagramVerified,
        blogVerified: blogVerified,
      }

      console.log("[v0] Current user profile created:", currentUserProfile)

      const filteredInfluencers = allInfluencers.filter((inf) => inf.id !== 999)
      displayInfluencers = [currentUserProfile, ...filteredInfluencers]
    }

    const activeFilters = [...verificationStatus]
    if (quickInstagramFilter) {
      activeFilters.push("instagram")
    }
    if (quickBlogFilter) {
      activeFilters.push("blog")
    }

    const filtered = displayInfluencers
      .filter((influencer) => {
        const hasAvatar = influencer.avatar && influencer.avatar !== "/placeholder.svg"
        const hasName = influencer.name && influencer.name.trim() !== ""
        const hasCategory = influencer.category && influencer.category.trim() !== ""
        const hasFollowers = influencer.followers && influencer.followers !== "0"

        const isProfileComplete = hasAvatar && hasName && hasCategory && hasFollowers

        if (!isProfileComplete) {
          return false
        }

        if (selectedCategories.length > 0 && !selectedCategories.includes(influencer.category)) {
          return false
        }

        if (selectedFollowerRanges.length > 0) {
          const followerCount = Number.parseInt(influencer.followers)
          const matchesRange = selectedFollowerRanges.some((rangeLabel) => {
            const range = followerRanges.find((r) => r.label === rangeLabel)
            return range && followerCount >= range.min && followerCount < range.max
          })
          if (!matchesRange) return false
        }

        if (activeFilters.length > 0) {
          const hasInstagram = activeFilters.includes("instagram")
          const hasBlog = activeFilters.includes("blog")

          if (hasInstagram && hasBlog) {
            if (!influencer.instagramVerified || !influencer.blogVerified) {
              return false
            }
          } else if (hasInstagram && !hasBlog) {
            if (!influencer.instagramVerified) {
              return false
            }
          } else if (hasBlog && !hasInstagram) {
            if (!influencer.blogVerified) {
              return false
            }
          }
        }

        if (searchQuery.trim()) {
          const query = searchQuery.toLowerCase().trim()
          return (
            influencer.name.toLowerCase().includes(query) ||
            influencer.category.toLowerCase().includes(query) ||
            influencer.hashtags.some((tag) => tag.toLowerCase().includes(query))
          )
        }

        return true
      })
      .sort((a, b) => {
        switch (sortBy) {
          case "followers":
            return Number.parseInt(b.followers) - Number.parseInt(a.followers)
          case "engagement":
            return Number.parseFloat(b.engagement) - Number.parseFloat(a.engagement)
          case "averageLikes":
            return Number.parseInt(b.averageLikes || "0") - Number.parseInt(a.averageLikes || "0")
          case "recommended":
          default:
            return 0
        }
      })

    setFilteredInfluencers(filtered)
  }, [
    selectedCategories,
    selectedFollowerRanges,
    searchQuery,
    sortBy,
    verificationStatus,
    quickInstagramFilter,
    quickBlogFilter,
    isInfluencerMode,
  ])

  const handleResetFilters = () => {
    setVerificationStatus([])
    setSelectedCategories([])
    setSelectedFollowerRanges([])
    setQuickInstagramFilter(false)
    setQuickBlogFilter(false)
  }

  const handleApplyFilters = () => {
    // Placeholder for filter application logic
  }

  const handlePreview = () => {
    // Placeholder for preview logic
  }

  return (
    <div className="min-h-screen bg-white pb-20">
      <TopHeader title="인플루언서 찾기" />

      {isInfluencerMode && !isInfluencerProfileComplete && (
        <div className="mx-4 mt-4 rounded-2xl p-4">
          <p className="text-sm text-gray-500 mb-2">프로필 정보를 입력하고 협업을 진행해요.</p>
          <div className="w-full bg-gray-200 h-1.5 rounded-full overflow-hidden">
            <div
              className="bg-[#7b68ee] h-full rounded-full transition-all duration-300"
              style={{ width: `${influencerProfileCompletion}%` }}
            />
          </div>
          <div className="flex justify-end mt-1">
            <span className="text-xs text-gray-500">{influencerProfileCompletion}%</span>
          </div>
        </div>
      )}

      <main
        className="pt-2 pb-0 space-y-2"
        style={{
          paddingLeft: "calc(16px + env(safe-area-inset-left))",
          paddingRight: "calc(16px + env(safe-area-inset-right))",
        }}
      >
        <div className="space-y-3">
          <div>
            <div className="flex justify-between items-center">
              <h2 className="text-lg font-bold text-gray-900">플루잇이 추천하는 파트너</h2>
              <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded-full">광고</span>
            </div>
          </div>
          <div
            className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide -mx-4 px-4"
            style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
          >
            {recommendedInfluencers.map((influencer) => (
              <ProfileCard
                key={`rec-${influencer.id}`}
                influencer={influencer}
                isHorizontal={true}
                isRecommended={true}
              />
            ))}
          </div>
        </div>
      </main>

      <main
        className="pt-6 pb-0 space-y-1"
        style={{
          paddingLeft: "calc(16px + env(safe-area-inset-left))",
          paddingRight: "calc(16px + env(safe-area-inset-right))",
        }}
      >
        <div className="space-y-2">
          <div>
            <div className="relative">
              <Input
                placeholder="인플루언서 이름, 해시태그 검색"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="bg-gray-100 rounded-full pl-4 pr-20 py-4 border-gray-200 placeholder:text-gray-400 text-gray-700 h-12"
              />
              <div className="absolute right-3 top-1/2 transform -translate-y-1/2 flex items-center gap-2">
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery("")}
                    className="text-gray-400 hover:text-gray-600 transition-colors"
                  >
                    <span className="text-sm">✕</span>
                  </button>
                )}
                <button>
                  <Search className="w-4 h-4 text-gray-400" />
                </button>
              </div>
            </div>
            {searchQuery && (
              <p className="text-xs text-gray-500 mt-2 ml-1">검색 결과: {filteredInfluencers.length}명</p>
            )}
          </div>

          <div className="space-y-1">
            <div className="flex justify-between items-center gap-1">
              <div className="flex gap-1 overflow-x-auto pb-2">
                <Button
                  variant="outline"
                  className="rounded-full whitespace-nowrap bg-white h-8 px-2 text-xs"
                  onClick={() => setIsFilterOpen(true)}
                >
                  <SlidersHorizontal className="w-3.5 h-3.5 mr-0.5" />
                  필터
                </Button>
                <Button
                  variant="outline"
                  className="rounded-full whitespace-nowrap bg-white h-8 px-2 text-xs"
                  onClick={() => setIsSortOpen(true)}
                >
                  {sortBy}
                  <ChevronDown className="w-3.5 h-3.5 -ml-0.5" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className={`h-10 w-10 rounded-full transition-colors ${
                    quickInstagramFilter
                      ? "bg-[#E1306C]/10 text-[#E1306C]"
                      : "bg-gray-100 text-gray-500 hover:bg-gray-200"
                  }`}
                  onClick={() => setQuickInstagramFilter(!quickInstagramFilter)}
                >
                  <Instagram className="w-5 h-5" />
                </Button>

                <Button
                  variant="ghost"
                  size="icon"
                  className={`h-10 w-10 rounded-full transition-colors ${
                    quickBlogFilter ? "bg-[#03C75A]/10 text-[#03C75A]" : "bg-gray-100 text-gray-500 hover:bg-gray-200"
                  }`}
                  onClick={() => setQuickBlogFilter(!quickBlogFilter)}
                >
                  <BookOpen className="w-5 h-5" />
                </Button>
              </div>

              <div className="flex-shrink-0">
                <div className="relative flex rounded-full bg-gray-100 overflow-hidden h-8 p-1">
                  <div
                    className={`absolute top-1 bottom-1 w-[calc(50%-4px)] bg-white rounded-full transition-all duration-300 ease-in-out shadow-sm ${viewMode === "grid" ? "left-1" : "left-[calc(50%+2px)]"}`}
                  />

                  <button
                    className={`relative z-10 rounded-full px-2 py-1 h-full flex-1 transition-all duration-200 flex items-center justify-center ${viewMode === "grid" ? "text-gray-900" : "text-gray-500 hover:text-gray-700"}`}
                    onClick={() => setViewMode("grid")}
                  >
                    <Grid3X3 className="w-3.5 h-3.5" />
                  </button>

                  <button
                    className={`relative z-10 rounded-full px-2 py-1 h-full flex-1 transition-all duration-200 flex items-center justify-center ${viewMode === "horizontal" ? "text-gray-900" : "text-gray-500 hover:text-gray-700"}`}
                    onClick={() => setViewMode("horizontal")}
                  >
                    <List className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div className="pt-2 pb-2">
            <div className="relative">
              <Carousel
                setApi={setBannerApi}
                opts={{
                  align: "start",
                  loop: false,
                  dragFree: false,
                  containScroll: "trimSnaps",
                  slidesToScroll: 1,
                  skipSnaps: false,
                  inViewThreshold: 1.0,
                }}
                className="w-full"
              >
                <CarouselContent className="ml-0">
                  {bannerAds.map((banner, index) => (
                    <CarouselItem key={banner.id} className="pl-0 mr-3 last:mr-0">
                      <div
                        className={`w-full h-20 md:h-30 lg:h-36 ${banner.backgroundColor} ${banner.textColor} rounded-2xl p-4 flex flex-col justify-center`}
                      >
                        <h3 className="font-bold text-base leading-tight">{banner.title}</h3>
                        <p className="text-xs opacity-90 mt-1">{banner.subtitle}</p>
                      </div>
                    </CarouselItem>
                  ))}
                </CarouselContent>

                <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex gap-2 z-10">
                  {bannerAds.map((_, index) => (
                    <button
                      key={index}
                      className={`w-2 h-2 rounded-full transition-all duration-200 ${
                        index === currentBannerSlide ? "bg-white" : "bg-white/50"
                      }`}
                      onClick={() => bannerApi?.scrollTo(index)}
                    />
                  ))}
                </div>
              </Carousel>
            </div>
          </div>

          <div className="mt-[-4px]">
            {filteredInfluencers.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-gray-500 text-sm">검색 결과가 없습니다.</p>
                <p className="text-gray-400 text-xs mt-2">다른 키워드로 검색해보세요.</p>
              </div>
            ) : viewMode === "grid" ? (
              <div
                style={
                  {
                    display: "grid",
                    gridTemplateColumns: "repeat(2, calc((100% - var(--gap)) / 2))",
                    gap: "var(--gap)",
                    justifyContent: "center",
                    "--gap": "16px",
                  } as React.CSSProperties
                }
              >
                {filteredInfluencers.map((influencer) => (
                  <ProfileCard key={`all-${influencer.id}`} influencer={influencer} isGridMode={true} />
                ))}
              </div>
            ) : (
              <div className="space-y-3">
                {filteredInfluencers.map((influencer) => (
                  <ProfileCard key={`horizontal-${influencer.id}`} influencer={influencer} isHorizontal={true} />
                ))}
              </div>
            )}
          </div>
        </div>
      </main>

      <Drawer open={isFilterOpen} onOpenChange={setIsFilterOpen}>
        <DrawerContent className="rounded-t-3xl">
          <div className="py-4 px-4 space-y-6">
            <div>
              <h3 className="font-semibold text-sm mb-3">인증상태</h3>
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => {
                    setVerificationStatus([])
                    setQuickInstagramFilter(false)
                    setQuickBlogFilter(false)
                  }}
                  className={`px-3 py-2 rounded-full text-sm font-medium transition-colors ${
                    verificationStatus.length === 0 && !quickInstagramFilter && !quickBlogFilter
                      ? "bg-[#7b68ee] text-white"
                      : "bg-gray-200 text-gray-700 hover:bg-gray-300"
                  }`}
                >
                  전체
                </button>
                <button
                  onClick={() => {
                    if (verificationStatus.includes("인스타그램")) {
                      setVerificationStatus(verificationStatus.filter((v) => v !== "인스타그램"))
                    } else {
                      setVerificationStatus([...verificationStatus, "인스타그램"])
                    }
                  }}
                  className={`px-3 py-2 rounded-full text-sm font-medium transition-colors ${
                    verificationStatus.includes("인스타그램")
                      ? "bg-[#7b68ee] text-white"
                      : "bg-gray-200 text-gray-700 hover:bg-gray-300"
                  }`}
                >
                  인스타그램
                </button>
                <button
                  onClick={() => {
                    if (verificationStatus.includes("블로그")) {
                      setVerificationStatus(verificationStatus.filter((v) => v !== "블로그"))
                    } else {
                      setVerificationStatus([...verificationStatus, "블로그"])
                    }
                  }}
                  className={`px-3 py-2 rounded-full text-sm font-medium transition-colors ${
                    verificationStatus.includes("블로그")
                      ? "bg-[#7b68ee] text-white"
                      : "bg-gray-200 text-gray-700 hover:bg-gray-300"
                  }`}
                >
                  블로그
                </button>
              </div>
            </div>

            <div>
              <h3 className="font-semibold text-sm mb-3">카테고리</h3>
              <div className="flex flex-wrap gap-2">
                {categories.map((category) => (
                  <button
                    key={category}
                    onClick={() => handleCategoryChange(category, !selectedCategories.includes(category))}
                    className={`px-3 py-2 rounded-full text-sm font-medium transition-colors ${
                      selectedCategories.includes(category)
                        ? "bg-[#7b68ee] text-white"
                        : "bg-gray-200 text-gray-700 hover:bg-gray-300"
                    }`}
                  >
                    {category}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <h3 className="font-semibold text-sm mb-3">팔로워 수</h3>
              <div className="flex flex-wrap gap-2">
                {followerRanges.map((range) => (
                  <button
                    key={range.label}
                    onClick={() =>
                      handleFollowerRangeChange(range.label, !selectedFollowerRanges.includes(range.label))
                    }
                    className={`px-3 py-2 rounded-full text-sm font-medium transition-colors ${
                      selectedFollowerRanges.includes(range.label)
                        ? "bg-[#7b68ee] text-white"
                        : "bg-gray-200 text-gray-700 hover:bg-gray-300"
                    }`}
                  >
                    {range.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex gap-2 pt-4 pb-2">
              <Button
                variant="outline"
                onClick={handleResetFilters}
                className="flex-1 rounded-lg h-12 hover:bg-gray-50 bg-transparent"
              >
                초기화
              </Button>
              <DrawerClose asChild>
                <Button
                  className="flex-1 bg-[#7b68ee] hover:bg-[#7b68ee]/90 rounded-lg h-12"
                  onClick={handleApplyFilters}
                >
                  적용
                </Button>
              </DrawerClose>
            </div>
          </div>
        </DrawerContent>
      </Drawer>

      <Drawer open={isSortOpen} onOpenChange={setIsSortOpen}>
        <DrawerHeader className="text-left border-b border-gray-100">
          <DrawerTitle>정렬</DrawerTitle>
        </DrawerHeader>
        <DrawerContent className="rounded-t-3xl">
          <div className="flex justify-center pt-4 pb-2">
            <div className="w-12 h-1 bg-gray-300 rounded-full" />
          </div>
          <div className="px-4 pt-4 pb-2 space-y-2">
            {sortOptions.map((option) => (
              <button
                key={option.value}
                onClick={() => setTempSortBy(option.label)}
                className={`w-full p-3 rounded-lg text-left transition-colors ${
                  tempSortBy === option.label
                    ? "bg-[#7b68ee] text-white"
                    : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>
          <DrawerFooter className="pt-2 pb-6">
            <div className="flex gap-2">
              <DrawerClose asChild>
                <Button variant="outline" className="flex-1 bg-transparent h-12">
                  취소
                </Button>
              </DrawerClose>
              <Button onClick={handleSortApply} className="flex-1 bg-[#7b68ee] hover:bg-[#7b68ee]/90 h-12">
                적용
              </Button>
            </div>
          </DrawerFooter>
        </DrawerContent>
      </Drawer>
    </div>
  )
}
