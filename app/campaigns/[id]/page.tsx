"use client"

import { useParams } from "next/navigation"

import { useState, useRef, useEffect } from "react"
import { useCampaigns } from "@/lib/campaign-store"
import { useViewHistory } from "@/lib/view-history-store"
import { useChatStore } from "@/lib/chat-store"
import { useApplicationStore } from "@/lib/application-store"
import { Button } from "@/components/ui/button"
import { ArrowLeft, MoreVertical, MapPin, Home, Gift, Video, Tag, X, Lightbulb, ChevronDown } from "lucide-react"
import Link from "next/link"
import { notFound, usePathname, useRouter } from "next/navigation"
import { calculateInfluencerProfileCompletion } from "@/lib/profile-completion"
import { Textarea } from "@/components/ui/textarea"

const mockApplicantsData: Record<number, any[]> = {
  1: [
    {
      id: 1,
      name: "김뷰티",
      followers: "125K",
      engagement: 4.2,
      category: "뷰티·화장품",
      region: "서울",
      price: "50만원",
      avatar: "/korean-beauty-influencer.jpg",
      verified: true,
      trustScore: 4.8,
    },
    {
      id: 2,
      name: "박뷰티",
      followers: "89K",
      engagement: 5.1,
      category: "뷰티·화장품",
      region: "부산",
      price: "35만원",
      avatar: "/korean-beauty-influencer-2.jpg",
      verified: true,
      trustScore: 4.6,
    },
    {
      id: 3,
      name: "이뷰티",
      followers: "203K",
      engagement: 3.8,
      category: "뷰티·화장품",
      region: "서울",
      price: "80만원",
      avatar: "/korean-beauty-influencer-3.jpg",
      verified: false,
      trustScore: 4.3,
    },
  ],
  2: [
    {
      id: 4,
      name: "최민지",
      followers: "156K",
      engagement: 4.5,
      category: "라이프스타일",
      region: "서울",
      price: "60만원",
      avatar: "/korean-fashion-influencer-woman-stylish-outfit.jpg",
      verified: true,
      trustScore: 4.7,
    },
    {
      id: 5,
      name: "정수아",
      followers: "98K",
      engagement: 5.3,
      category: "음식·맛집",
      region: "경기",
      price: "45만원",
      avatar: "/korean-food-influencer-woman-cooking-restaurant-re.jpg",
      verified: true,
      trustScore: 4.9,
    },
  ],
  7: [
    {
      id: 2,
      name: "박지민",
      followers: "52K",
      engagement: 4.1,
      category: "뷰티·화장품",
      region: "서울시 강남구",
      price: "50만원",
      avatar: "/korean-beauty-influencer-woman-makeup-skincare.jpg",
      verified: true,
      trustScore: 4.7,
    },
    {
      id: 6,
      name: "정민아",
      followers: "63K",
      engagement: 4.7,
      category: "뷰티·화장품",
      region: "서울시 압구정",
      price: "60만원",
      avatar: "/korean-beauty-guru-woman-cosmetics-review.jpg",
      verified: true,
      trustScore: 4.8,
    },
    {
      id: 8,
      name: "송하늘",
      followers: "72K",
      engagement: 4.3,
      category: "푸드·외식",
      region: "서울시 종로구",
      price: "65만원",
      avatar: "/korean-food-influencer-woman-cooking-restaurant-re.jpg",
      verified: true,
      trustScore: 4.6,
    },
  ],
}

export default function CampaignDetailPage() {
  const params = useParams()
  const { getCampaignById, hideCampaignForUser } = useCampaigns() // Added hideCampaignForUser
  const { addViewedCampaign } = useViewHistory()
  const { addChat, chats } = useChatStore() // Added chats to get actual applicant data
  const { addApplication } = useApplicationStore()
  const [currentImageSlide, setCurrentImageSlide] = useState(0)
  const imageScrollRef = useRef<HTMLDivElement>(null)
  const pathname = usePathname()
  const router = useRouter()

  const [isInfluencerMode, setIsInfluencerMode] = useState(false)
  const [isProfileComplete, setIsProfileComplete] = useState(true)
  const [isFavorite, setIsFavorite] = useState(false)
  const [showProposalModal, setShowProposalModal] = useState(false)
  const [proposalText, setProposalText] = useState("")
  const [showMoreOptions, setShowMoreOptions] = useState(false) // Added state for more options modal
  const [expandTips, setExpandTips] = useState(false) // Added expandTips state for tips banner in proposal modal
  const [isProposalSent, setIsProposalSent] = useState(false) // Added state to track if proposal has been sent for this campaign

  const [influencerProfileData, setInfluencerProfileData] = useState({
    name: "밍밍 부인",
    avatar: "/korean-business-person.jpg",
    verified: true,
    category: "뷰티·화장품",
    followers: "125K",
    engagement: "4.2%",
    region: "서울시 강남구",
    trustScore: 4.8,
    hashtags: ["#뷰티", "#스킨케어", "#체험단"],
  })

  const campaignData = getCampaignById(Number.parseInt(params.id))

  const images =
    campaignData?.uploadedPhotos && campaignData.uploadedPhotos.length > 0
      ? campaignData.uploadedPhotos
      : campaignData?.images && campaignData.images.length > 0
        ? campaignData.images
        : [campaignData?.thumbnail || "/campaign-image.jpg"]

  useEffect(() => {
    const influencerMode = localStorage.getItem("influencer_mode") === "true"
    setIsInfluencerMode(influencerMode)

    if (influencerMode) {
      // Load saved proposal
      const savedProposal = localStorage.getItem("influencer_proposal")
      if (savedProposal) {
        setProposalText(savedProposal)
        console.log("[v0] Loaded saved proposal:", savedProposal.substring(0, 20) + "...")
      }

      // Check profile completion using the lib function
      const savedAvatar = localStorage.getItem("influencer_avatar")
      const savedNickname = localStorage.getItem("influencer_nickname")
      const savedCategory = localStorage.getItem("influencer_category")
      const savedBio = localStorage.getItem("influencer_bio")
      const savedActivityRate = localStorage.getItem("influencer_activity_rate")
      const savedRegion = localStorage.getItem("influencer_region")
      const savedHashtags = localStorage.getItem("influencer_hashtags")
      const savedPortfolio = localStorage.getItem("influencer_portfolio")

      const profileData = {
        avatar: savedAvatar || "",
        nickname: savedNickname || "",
        category: savedCategory || "",
        bio: savedBio || "",
        activityRate: savedActivityRate || "",
        region: savedRegion || "",
        hashtags: savedHashtags ? JSON.parse(savedHashtags) : [],
        portfolio: savedPortfolio ? JSON.parse(savedPortfolio) : [],
      }

      const completionPercentage = calculateInfluencerProfileCompletion(profileData)
      const isComplete = completionPercentage === 100
      setIsProfileComplete(isComplete)
      console.log("[v0] Profile complete:", isComplete, "percentage:", completionPercentage)
    }
  }, [])

  useEffect(() => {
    const handleFocus = () => {
      const influencerMode = localStorage.getItem("influencer_mode") === "true"
      if (influencerMode) {
        // Reload saved proposal
        const savedProposal = localStorage.getItem("influencer_proposal")
        if (savedProposal) {
          setProposalText(savedProposal)
          console.log("[v0] Reloaded saved proposal on focus")
        }

        // Recheck profile completion
        const savedAvatar = localStorage.getItem("influencer_avatar")
        const savedNickname = localStorage.getItem("influencer_nickname")
        const savedCategory = localStorage.getItem("influencer_category")
        const savedBio = localStorage.getItem("influencer_bio")
        const savedActivityRate = localStorage.getItem("influencer_activity_rate")
        const savedRegion = localStorage.getItem("influencer_region")
        const savedHashtags = localStorage.getItem("influencer_hashtags")
        const savedPortfolio = localStorage.getItem("influencer_portfolio")

        const profileData = {
          avatar: savedAvatar || "",
          nickname: savedNickname || "",
          category: savedCategory || "",
          bio: savedBio || "",
          activityRate: savedActivityRate || "",
          region: savedRegion || "",
          hashtags: savedHashtags ? JSON.parse(savedHashtags) : [],
          portfolio: savedPortfolio ? JSON.parse(savedPortfolio) : [],
        }

        const completionPercentage = calculateInfluencerProfileCompletion(profileData)
        const isComplete = completionPercentage === 100
        setIsProfileComplete(isComplete)
        console.log("[v0] Profile complete (on focus):", isComplete, "percentage:", completionPercentage)
      }
    }

    window.addEventListener("focus", handleFocus)
    return () => window.removeEventListener("focus", handleFocus)
  }, [])

  useEffect(() => {
    const savedProposal = localStorage.getItem("influencer_proposal")
    console.log("[v0] Loading saved proposal from localStorage:", savedProposal)
    if (savedProposal) {
      setProposalText(savedProposal)
      console.log("[v0] Proposal loaded successfully")
    } else {
      console.log("[v0] No saved proposal found")
    }

    const savedCategory = localStorage.getItem("influencer_category")
    if (savedCategory) {
      setInfluencerProfileData((prev) => ({
        ...prev,
        category: savedCategory,
      }))
    }
  }, [])

  useEffect(() => {
    if (showProposalModal) {
      const savedProposal = localStorage.getItem("influencer_proposal")
      console.log("[v0] Reloading proposal when modal opens:", savedProposal)
      if (savedProposal) {
        setProposalText(savedProposal)
        console.log("[v0] Proposal reloaded successfully in modal")
      }

      // Load actual user profile data
      const savedAvatar = localStorage.getItem("influencer_avatar")
      const savedNickname = localStorage.getItem("influencer_nickname")
      const savedCategory = localStorage.getItem("influencer_category")
      const savedRegion = localStorage.getItem("influencer_region")
      const savedHashtags = localStorage.getItem("influencer_hashtags")
      const savedFollowers = localStorage.getItem("influencer_followers")
      const savedEngagement = localStorage.getItem("influencer_engagement")

      setInfluencerProfileData({
        name: savedNickname || "인플루언서",
        avatar: savedAvatar || "/korean-beauty-influencer.jpg",
        verified: true,
        category: savedCategory || "뷰티·화장품",
        region: savedRegion || "서울",
        followers: savedFollowers || "10K",
        followersDisplay: savedFollowers || "10K",
        engagement: savedEngagement || "5.2%",
        hashtags: savedHashtags ? JSON.parse(savedHashtags) : [],
      })
    }
  }, [showProposalModal])

  useEffect(() => {
    if (isInfluencerMode && campaignData) {
      addViewedCampaign({
        id: campaignData.id,
        title: campaignData.title,
        location: campaignData.location,
        reward: campaignData.reward,
        thumbnail: campaignData.thumbnail,
        category: campaignData.category,
        company: campaignData.company,
        visitType: campaignData.visitType,
      })
      console.log("[v0] Added campaign to view history:", campaignData.id)
    }
  }, [campaignData, addViewedCampaign])

  useEffect(() => {
    if (isInfluencerMode && campaignData) {
      const savedFavorites = localStorage.getItem("campaign-favorites")
      console.log("[v0] Loading saved favorites:", savedFavorites)
      if (savedFavorites) {
        const favorites = JSON.parse(savedFavorites)
        const isFav = favorites.includes(campaignData.id)
        setIsFavorite(isFav)
        console.log("[v0] Campaign", campaignData.id, "is favorite:", isFav)
      }
    }
  }, [isInfluencerMode, campaignData])

  useEffect(() => {
    const imageScrollContainer = imageScrollRef.current
    if (!imageScrollContainer) return

    const handleImageScroll = () => {
      const scrollLeft = imageScrollContainer.scrollLeft
      const imageWidth = imageScrollContainer.scrollWidth / images.length
      const currentIndex = Math.round(scrollLeft / imageWidth)
      setCurrentImageSlide(currentIndex)
    }

    imageScrollContainer.addEventListener("scroll", handleImageScroll)
    return () => imageScrollContainer.removeEventListener("scroll", handleImageScroll)
  }, [images.length])

  useEffect(() => {
    const id = Number.parseInt(params.id)
    const sentProposals = JSON.parse(localStorage.getItem("sent_proposals") || "{}")
    if (sentProposals[id]) {
      setIsProposalSent(true)
      console.log("[v0] Proposal already sent for campaign:", id)
    }
  }, [router, params.id])

  if (!campaignData) {
    notFound()
  }

  const toggleFavorite = () => {
    const savedFavorites = localStorage.getItem("campaign-favorites")
    const favorites = savedFavorites ? JSON.parse(savedFavorites) : []

    let newFavorites
    if (favorites.includes(campaignData.id)) {
      newFavorites = favorites.filter((id: number) => id !== campaignData.id)
      setIsFavorite(false)
      console.log("[v0] Removed from favorites:", campaignData.id)
    } else {
      newFavorites = [...favorites, campaignData.id]
      setIsFavorite(true)
      console.log("[v0] Added to favorites:", campaignData.id)
    }

    localStorage.setItem("campaign-favorites", JSON.stringify(newFavorites))
    console.log("[v0] Updated favorites:", newFavorites)
  }

  const handleApply = () => {
    if (!isProfileComplete) {
      router.push("/profile")
      return
    }
    setShowProposalModal(true)
  }

  const handleSubmitProposal = () => {
    console.log("[v0] Submitting proposal for campaign:", campaignData.id)

    const savedAvatar = localStorage.getItem("user_avatar")
    const savedUsername = localStorage.getItem("username")
    const savedCategory = localStorage.getItem("influencer_category")
    const savedHashtagsStr = localStorage.getItem("influencer_profile_hashtags")
    const savedInstagram = localStorage.getItem("influencer_instagram")
    const savedVerificationStatus = localStorage.getItem("influencer_instagram_verification_status")

    let savedHashtags: string[] = []
    try {
      savedHashtags = savedHashtagsStr ? JSON.parse(savedHashtagsStr) : []
    } catch {
      savedHashtags = []
    }

    const profileDataToSend = {
      name: savedUsername || "인플루언서",
      avatar: savedAvatar || "",
      verified: savedVerificationStatus === "verified",
      category: savedCategory || "뷰티·화장품",
      followers: "125K", // This would come from actual data
      engagement: "4.2%", // This would come from actual data
      region: "서울시 강남구", // This would come from actual data
      trustScore: 4.8, // This would come from actual data
      hashtags: savedHashtags.length > 0 ? savedHashtags : ["#뷰티", "#스킨케어"],
    }

    const chatId = addChat({
      campaignId: campaignData.id,
      campaignTitle: campaignData.title,
      campaignCategory: campaignData.category,
      campaignStatus: campaignData.status || "진행중", // Changed "구인 진행 중" to valid status "진행중"
      campaignReward: campaignData.reward,
      campaignThumbnail: campaignData.thumbnail,
      influencerId: 1,
      influencerName: "나",
      influencerAvatar: "/placeholder.svg",
      advertiserId: campaignData.advertiserId || 1,
      advertiserName: campaignData.company || "광고주",
      advertiserAvatar: "/placeholder.svg",
      lastMessage: "제안서를 보냈습니다",
      time: "방금 전",
      unreadCount: 0,
      isUnread: false,
      isActiveCollaboration: false,
      initiatedBy: "influencer",
      status: "pending",
      messages: [
        {
          id: 1,
          senderId: 1,
          senderType: "influencer",
          content: proposalText,
          timestamp: new Date().toISOString(),
          type: "proposal",
          profileData: profileDataToSend,
        },
      ],
    })

    addApplication({
      campaignId: campaignData.id,
      applicationStatus: "지원 완료",
      campaignStatus: campaignData.status || "진행중", // Changed hardcoded "구인 진행중" to actual campaign status "진행중"
      campaignStatusColor: "bg-[#03C75A]",
      title: campaignData.title,
      advertiser: campaignData.company || "광고주",
      appliedTime: "방금 전",
      proposalText: proposalText,
    })

    console.log("[v0] Created chat", chatId, "with status: pending (hidden from influencer until accepted)")
    alert("캠페인 지원이 완료되었습니다! 광고주가 수락하면 채팅방이 생성됩니다.")

    const id = campaignData.id
    const sentProposals = JSON.parse(localStorage.getItem("sent_proposals") || "{}")
    sentProposals[id] = {
      timestamp: new Date().toISOString(),
      proposalText: proposalText,
    }
    localStorage.setItem("sent_proposals", JSON.stringify(sentProposals))
    setIsProposalSent(true)

    setShowProposalModal(false)
  }

  const getNegotiationText = () => {
    if (campaignData.negotiationOption === "yes") {
      return "협의 가능"
    } else if (campaignData.negotiationOption === "no") {
      return "협의 불가"
    }
    return "딜 가능"
  }

  const campaignId = Number.parseInt(params.id)
  const applicantsForCampaign = mockApplicantsData[campaignId] || []
  const actualApplicantCount = applicantsForCampaign.length

  const campaignChats = chats.filter((chat) => chat.campaignId === campaignId)
  const actualViewedCount = campaignChats.filter((chat) => chat.isRead).length

  console.log("[v0] Campaign ID:", params.id)
  console.log("[v0] Mock applicants for campaign:", actualApplicantCount)
  console.log("[v0] Campaign chats:", campaignChats.length)
  console.log("[v0] Viewed count:", actualViewedCount)

  const handleHideCampaign = () => {
    hideCampaignForUser(campaignData.id)
    setShowMoreOptions(false)
    // Navigate back to campaigns page
    window.location.href = "/campaigns"
  }

  return (
    <div className="min-h-screen bg-white pb-20">
      <div className="fixed top-0 left-0 right-0 z-50">
        <div className="flex items-center justify-between px-4 h-14">
          <div className="flex items-center gap-2">
            <button
              onClick={() => router.back()}
              className="p-2 -ml-2 hover:bg-gray-100 rounded-full transition-colors"
            >
              <ArrowLeft className="w-6 h-6 text-black" />
            </button>
          </div>

          <div></div>

          <div className="flex items-center gap-1">
            <Button
              variant="ghost"
              size="icon"
              className="h-9 w-9 hover:bg-gray-100/50"
              onClick={() => setShowMoreOptions(true)}
            >
              <MoreVertical className="w-6 h-6 text-black" />
            </Button>
          </div>
        </div>
      </div>

      <main className="space-y-4">
        <div className="relative">
          <div
            ref={imageScrollRef}
            className="flex overflow-x-auto scrollbar-hide rounded-b-3xl overflow-hidden"
            style={{
              scrollbarWidth: "none",
              msOverflowStyle: "none",
              scrollSnapType: "x mandatory",
            }}
          >
            {images.map((image, index) => (
              <div
                key={index}
                className="min-w-full w-full aspect-square flex-shrink-0"
                style={{ scrollSnapAlign: "start" }}
              >
                <img
                  src={image || "/placeholder.svg?height=256&width=400&query=campaign image"}
                  alt={`캠페인 이미지 ${index + 1}`}
                  className="w-full h-full object-cover"
                />
              </div>
            ))}
          </div>

          {images.length > 1 && (
            <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex gap-2">
              {images.map((_, index) => (
                <button
                  key={index}
                  className={`w-2 h-2 rounded-full transition-all duration-300 ${
                    index === currentImageSlide ? "bg-white w-6" : "bg-white/50"
                  }`}
                  onClick={() => {
                    const imageScrollContainer = imageScrollRef.current
                    if (imageScrollContainer) {
                      const imageWidth = imageScrollContainer.scrollWidth / images.length
                      imageScrollContainer.scrollTo({
                        left: index * imageWidth,
                        behavior: "smooth",
                      })
                    }
                  }}
                />
              ))}
            </div>
          )}
        </div>

        <div className="px-4">
          <div className="flex gap-2 flex-wrap items-center">
            {campaignData.platform && (
              <div className="flex items-center">
                {campaignData.platform === "instagram" ? (
                  <img src="/instagram-icon.png" alt="Instagram" className="w-6 h-6" />
                ) : (
                  <img src="/blog-icon.png" alt="Blog" className="w-6 h-6" />
                )}
              </div>
            )}

            <span className="bg-gray-100 text-gray-600 font-medium text-xs px-2 py-1 rounded">
              {campaignData.visitType === "visit" ? "방문형" : "비방문형"}
            </span>

            <span className="bg-[#7b68ee]/10 text-[#7b68ee] font-medium text-xs px-2 py-1 rounded">
              {campaignData.category}
            </span>

            {campaignData.contentType && (
              <span className="bg-[#7b68ee]/10 text-[#7b68ee] font-medium text-xs px-2 py-1 rounded">
                {campaignData.contentType === "릴스+피드" ? "릴스+게시물" : campaignData.contentType}
              </span>
            )}
          </div>
        </div>

        <div className="px-4 space-y-4">
          <div className="space-y-3">
            <h2 className="text-xl font-bold text-black leading-tight">{campaignData.title}</h2>

            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full overflow-hidden flex-shrink-0 bg-gray-200">
                <img
                  src={campaignData.advertiserAvatar || "/placeholder.svg"}
                  alt={`${campaignData.company} 프로필`}
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="flex items-center gap-2 text-sm text-gray-500">
                <span>{campaignData.company || "브랜드"}</span>
                <span>•</span>
                <span>{campaignData.timeAgo}</span>
              </div>
            </div>

            {campaignData.visitType === "visit" && campaignData.location && (
              <div className="flex items-center gap-2 text-sm text-gray-500">
                <MapPin className="w-4 h-4 text-[#7b68ee]" />
                <span>{campaignData.location}</span>
              </div>
            )}

            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="text-lg font-bold text-black">{campaignData.reward}</span>
                {campaignData.isDealPossible && (
                  <div className="px-2 py-1 bg-white rounded-full">
                    <span className="text-xs text-[#7b68ee]">{getNegotiationText()}</span>
                  </div>
                )}
              </div>
              {campaignData.recruitCount && (
                <div className="flex items-center gap-2">
                  <p className="text-sm text-gray-600">
                    <span className="text-base text-[#7b68ee] font-semibold">{campaignData.applicants ?? 0}</span>/
                    <span className="text-base">{campaignData.recruitCount}</span> 명 모집중
                  </p>
                  {Number(campaignData.confirmedApplicants ?? 0) > 0 &&
                  Number(campaignData.recruitCount) > 0 &&
                  Number(campaignData.confirmedApplicants ?? 0) / Number(campaignData.recruitCount) >= 0.7 ? (
                    <span className="text-orange-500 text-xs px-2 py-1 font-medium">마감 임박</span>
                  ) : null}
                </div>
              )}
            </div>
          </div>

          <div className="bg-gray-50 rounded-2xl p-4 space-y-2">
            <p className="text-sm font-medium text-gray-700">
              <span className="font-semibold text-gray-900">{actualApplicantCount}명</span>의 지원자가 있어요.
            </p>

            <p className="text-sm text-gray-500">
              이 중 <span className="font-semibold text-gray-700">{actualViewedCount}명</span>의 지원서를 확인했어요.
            </p>

            {campaignData.recruitCount && (
              <div className="pt-2 mt-2 border-t border-gray-200">
                <p className="text-sm text-gray-700">
                  <span className="font-medium text-[#7b68ee]">{campaignData.recruitCount}명 모집</span> 중{" "}
                  <span className="font-medium text-[#7b68ee]">{campaignData.confirmedApplicants ?? 0}명 확정</span>,{" "}
                  <span className="font-medium text-gray-900">
                    {Number(campaignData.recruitCount ?? 0) - Number(campaignData.confirmedApplicants ?? 0)}명 남음
                  </span>
                </p>
              </div>
            )}
          </div>

          <div className="space-y-6 pt-8">
            {campaignData.visitType && (
              <div className="pb-6">
                <h4 className="font-semibold text-gray-700 mb-3 flex items-center gap-2">
                  <Tag className="w-5 h-5 text-gray-600" />
                  캠페인 유형
                </h4>
                <div className="bg-gray-50 rounded-lg p-4">
                  <div className="flex items-center gap-2">
                    {campaignData.visitType === "visit" ? (
                      <>
                        <MapPin className="w-4 h-4 text-[#7b68ee]" />
                        <span className="text-sm text-gray-700">방문형 캠페인</span>
                      </>
                    ) : (
                      <>
                        <Home className="w-4 h-4 text-[#7b68ee]" />
                        <span className="text-sm text-gray-700">비방문형 캠페인</span>
                      </>
                    )}
                  </div>
                </div>
              </div>
            )}

            {(campaignData.contentType || campaignData.videoDuration) && (
              <div className="pb-6 space-y-4">
                {campaignData.contentType && (
                  <div>
                    <h4 className="font-semibold text-gray-700 mb-2 flex items-center gap-2">
                      <Video className="w-5 h-5 text-gray-600" />
                      콘텐츠 유형
                    </h4>
                    <div className="bg-gray-50 rounded-lg p-4">
                      <span className="inline-block px-3 py-1.5 bg-white text-[#7b68ee] rounded-full text-sm border border-[#7b68ee]">
                        {campaignData.contentType}
                      </span>
                      {campaignData.videoDuration &&
                        (campaignData.contentType === "릴스" || campaignData.contentType === "릴스+피드") && (
                          <span className="inline-block px-3 py-1.5 bg-white text-[#7b68ee] rounded-full text-sm ml-2 border border-[#7b68ee]">
                            릴스 {campaignData.videoDuration}
                          </span>
                        )}
                    </div>
                  </div>
                )}
              </div>
            )}

            {campaignData.rewardType && (
              <div className="pb-6 space-y-3">
                <h4 className="font-semibold text-gray-700 mb-3 flex items-center gap-2">
                  <Gift className="w-5 h-5 text-gray-600" />
                  제공 내역
                </h4>

                <div className="bg-gray-50 rounded-lg p-4">
                  {campaignData.rewardType === "payment" && (
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <span className="text-sm text-gray-700">
                          {campaignData.paymentAmount === "인플루언서와 직접 협의"
                            ? "협의 후 결정"
                            : `${campaignData.paymentAmount}만원`}
                        </span>
                        {campaignData.isDealPossible && (
                          <span className="px-2 py-1 bg-white text-[#7b68ee] rounded-full text-xs border border-[#7b68ee]">
                            딜 가능
                          </span>
                        )}
                      </div>
                      {campaignData.additionalRewardInfo && (
                        <div className="mt-3 pt-3 border-t border-gray-200">
                          <p className="text-xs text-gray-500 mb-1">추가 정보</p>
                          <p className="text-sm text-gray-700 whitespace-pre-wrap">
                            {campaignData.additionalRewardInfo}
                          </p>
                        </div>
                      )}
                    </div>
                  )}

                  {campaignData.rewardType === "product" && (
                    <div className="space-y-2">
                      <p className="text-sm text-gray-700">{campaignData.productName}</p>
                      {campaignData.additionalRewardInfo && (
                        <div className="mt-3 pt-3 border-t border-gray-200">
                          <p className="text-xs text-gray-500 mb-1">추가 정보</p>
                          <p className="text-sm text-gray-700 whitespace-pre-wrap">
                            {campaignData.additionalRewardInfo}
                          </p>
                        </div>
                      )}
                    </div>
                  )}

                  {campaignData.rewardType === "other" && (
                    <div className="space-y-2">
                      <p className="text-sm text-gray-700">{campaignData.otherReward}</p>
                      {campaignData.additionalRewardInfo && (
                        <div className="mt-3 pt-3 border-t border-gray-200">
                          <p className="text-xs text-gray-500 mb-1">추가 정보</p>
                          <p className="text-sm text-gray-700 whitespace-pre-wrap">
                            {campaignData.additionalRewardInfo}
                          </p>
                        </div>
                      )}
                    </div>
                  )}

                  {campaignData.rewardType === "meal" && (
                    <div className="space-y-2">
                      <p className="text-sm text-gray-700">{campaignData.mealType}</p>
                      {campaignData.additionalRewardInfo && (
                        <div className="mt-3 pt-3 border-t border-gray-200">
                          <p className="text-xs text-gray-500 mb-1">추가 정보</p>
                          <p className="text-sm text-gray-700 whitespace-pre-wrap">
                            {campaignData.additionalRewardInfo}
                          </p>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            )}

            {campaignData.requiredContent && (
              <div className="pb-6">
                <h4 className="font-semibold text-gray-700 mb-3">콘텐츠에 포함할 내용</h4>
                <div className="bg-gray-50 rounded-lg p-4">
                  <p className="text-sm text-gray-700 whitespace-pre-wrap">{campaignData.requiredContent}</p>
                </div>
              </div>
            )}

            {campaignData.requiredScenes && (
              <div className="pb-10">
                <h4 className="font-semibold text-gray-700 mb-3">촬영 시 포함할 장면</h4>
                <div className="bg-gray-50 rounded-lg p-4">
                  <p className="text-sm text-gray-700 whitespace-pre-wrap">{campaignData.requiredScenes}</p>
                </div>

                {campaignData.isBrandTagRequired && campaignData.brandInstagram && (
                  <div className="mt-6">
                    <div className="flex items-center gap-2 mb-2">
                      <h4 className="font-semibold text-gray-700">브랜드 태그</h4>
                      <button
                        onClick={() => {
                          navigator.clipboard.writeText(`@${campaignData.brandInstagram}`)
                          alert("복사되었습니다")
                        }}
                        className="text-xs text-[#7b68ee] font-medium px-3 py-1 rounded-md border border-[#7b68ee] hover:bg-[#7b68ee] hover:text-white transition-colors"
                      >
                        복사
                      </button>
                    </div>
                    <div className="bg-gray-50 rounded-lg p-4">
                      <p className="text-sm text-gray-700">@{campaignData.brandInstagram}</p>
                    </div>
                  </div>
                )}

                {campaignData.isLocationTagRequired && campaignData.storeLocation && (
                  <div className="mt-6">
                    <div className="flex items-center gap-2 mb-2">
                      <h4 className="font-semibold text-gray-700">위치 태그</h4>
                      <button
                        onClick={() => {
                          navigator.clipboard.writeText(campaignData.storeLocation)
                          alert("복사되었습니다")
                        }}
                        className="text-xs text-[#7b68ee] font-medium px-3 py-1 rounded-md border border-[#7b68ee] hover:bg-[#7b68ee] hover:text-white transition-colors"
                      >
                        복사
                      </button>
                    </div>
                    <div className="bg-gray-50 rounded-lg p-4">
                      <p className="text-sm text-gray-700">{campaignData.storeLocation}</p>
                    </div>
                  </div>
                )}
              </div>
            )}

            {campaignData.hashtags && campaignData.hashtags.length > 0 && (
              <div className="pb-6">
                <h4 className="font-semibold text-gray-700 mb-2">필수 해시태그</h4>
                <p className="text-xs text-gray-500 mb-3">아래 해시태그를 콘텐츠에 포함해주세요.</p>
                <div className="bg-gray-50 rounded-lg p-4">
                  <div className="flex flex-wrap gap-2">
                    {campaignData.hashtags.map((tag: string, index: number) => (
                      <span
                        key={index}
                        className="bg-white px-3 py-1 rounded-full text-sm text-blue-600 border border-gray-200"
                      >
                        #{tag}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {campaignData.linkUrl && (
              <div className="pb-6">
                <h4 className="font-semibold text-gray-700 mb-3">링크 URL</h4>
                <div className="bg-gray-50 rounded-lg p-4">
                  <a
                    href={campaignData.linkUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm text-[#7b68ee] underline break-all"
                  >
                    {campaignData.linkUrl}
                  </a>
                </div>
              </div>
            )}

            {campaignData.visitTimeInfo && (
              <div className="pb-6">
                <h4 className="font-semibold text-gray-700 mb-3">방문 시간 안내</h4>
                <div className="bg-gray-50 rounded-lg p-4">
                  <p className="text-sm text-gray-700 whitespace-pre-wrap">{campaignData.visitTimeInfo}</p>
                </div>
              </div>
            )}

            {campaignData.preferentialInfo && (
              <div className="pb-6">
                <h4 className="font-semibold text-gray-700 mb-3">우대사항</h4>
                <div className="bg-gray-50 rounded-lg p-4">
                  <p className="text-sm text-gray-700 whitespace-pre-wrap">{campaignData.preferentialInfo}</p>
                </div>
              </div>
            )}

            {campaignData.additionalMemo && (
              <div className="pb-6">
                <h4 className="font-semibold text-gray-700 mb-3">추가 메모</h4>
                <div className="bg-gray-50 rounded-lg p-4">
                  <p className="text-sm text-gray-700 whitespace-pre-wrap">{campaignData.additionalMemo}</p>
                </div>
              </div>
            )}
          </div>

          <div className="w-screen -ml-4 border-t-8 border-gray-300 my-8"></div>

          {/* Advertiser Info Section */}
          <div className="px-4 py-6">
            <h3 className="text-base font-bold text-gray-900 mb-4">함께 일할 광고주님이에요</h3>

            <div className="flex items-center gap-3 mb-6">
              {/* Advertiser Avatar */}
              <div className="w-12 h-12 rounded-full overflow-hidden flex-shrink-0 bg-gray-200">
                <img
                  src={campaignData.advertiserAvatar || "/placeholder.svg"}
                  alt={`${campaignData.company} 프로필`}
                  className="w-full h-full object-cover"
                />
              </div>
              {/* Advertiser Name */}
              <h4 className="text-base font-bold text-gray-900">{campaignData.company || "광고주"}</h4>
            </div>

            {/* Stats with vertical dividers */}
            <div className="flex items-center divide-x divide-gray-200 pb-6">
              <div className="flex-1 text-center py-3">
                <div className="text-lg font-bold text-gray-900">{campaignData.advertiserCollaborations || 0}</div>
                <div className="text-sm text-gray-600 mt-1">협업 횟수</div>
              </div>
              <div className="flex-1 text-center py-3">
                <div className="text-lg font-bold text-gray-900">{campaignData.advertiserReviews || 0}</div>
                <div className="text-sm text-gray-600 mt-1">후기 수</div>
              </div>
              <div className="flex-1 text-center py-3">
                <div className="text-lg font-bold text-gray-900">
                  {campaignData.advertiserVerified ? "인증" : "미인증"}
                </div>
                <div className="text-sm text-gray-600 mt-1">사업자 인증</div>
              </div>
            </div>
          </div>

          <div className="w-screen -ml-4 border-t-8 border-gray-300 my-8"></div>

          {/* Collaboration Process Section */}
          <div className="px-4 py-6">
            <h3 className="text-base font-bold text-gray-900 mb-6">협업과정은 이렇게 진행돼요</h3>

            {/* Steps */}
            <div className="space-y-4 mb-6">
              <div className="flex gap-3">
                <span className="flex-shrink-0 w-6 h-6 rounded-full bg-[#7b68ee] text-white flex items-center justify-center text-sm font-bold">
                  1
                </span>
                <p className="text-sm text-gray-800 pt-0.5">광고주님이 제안서를 확인해요.</p>
              </div>
              <div className="flex gap-3">
                <span className="flex-shrink-0 w-6 h-6 rounded-full bg-[#7b68ee] text-white flex items-center justify-center text-sm font-bold">
                  2
                </span>
                <p className="text-sm text-gray-800 pt-0.5">광고주님의 결정에 따라 채팅방이 형성되어 협업을 진행해요</p>
              </div>
            </div>

            {/* Info Cards */}
            <div className="bg-gray-50 rounded-lg p-4 space-y-3">
              <div className="flex gap-3">
                <svg
                  className="w-5 h-5 flex-shrink-0 text-amber-500 mt-0.5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 9v2m0 4h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
                  />
                </svg>
                <p className="text-sm text-gray-800 leading-relaxed">
                  협업 확정 이후 일방적인 취소/노쇼 시 페널티가 부여돼요
                </p>
              </div>
              <div className="flex gap-3">
                <svg
                  className="w-5 h-5 flex-shrink-0 text-blue-500 mt-0.5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
                  />
                </svg>
                <p className="text-sm text-gray-800 leading-relaxed">
                  제안서 전송 이후, 광고주에게 채팅이 왔다면, 채팅을 통해 협업 확정 여부를 결정해요
                </p>
              </div>
            </div>
          </div>

          {/* Terms and Conditions */}
          <div className="px-4 pb-20 pt-6">
            <h3 className="font-bold text-gray-700 mb-4">📢 플루잇 이용 안내 및 유의사항</h3>
            <div className="space-y-3 text-xs text-gray-600 leading-relaxed">
              <div>
                <p className="font-semibold mb-1">1. 협업 확정 및 취소</p>
                <p>협업 확정 이후 일방적인 취소 또는 노쇼(no-show) 시, 해당 계정에 페널티가 부여될 수 있습니다.</p>
              </div>
              <div>
                <p className="font-semibold mb-1">2. 콘텐츠 가이드라인 준수</p>
                <p>광고주가 요구한 필수 콘텐츠, 장면, 해시태그 등을 정확히 포함하여 콘텐츠를 제작해주세요.</p>
              </div>
              <div>
                <p className="font-semibold mb-1">3. 브랜드 태그 및 위치 태그</p>
                <p>브랜드 태그 및 위치 태그가 필수인 경우, 콘텐츠에 반드시 태그를 포함하여 업로드해야 합니다.</p>
              </div>
              <div>
                <p className="font-semibold mb-1">4. 채팅 및 협업 진행</p>
                <p>제안서 전송 후 광고주로부터 채팅이 오면, 채팅을 통해 협업 진행 여부를 결정하게 됩니다.</p>
              </div>
              <div>
                <p className="font-semibold mb-1">5. 지원 취소 및 재지원</p>
                <p>지원 취소 시 해당 캠페인에 다시 지원할 수 없으니 신중하게 결정해주세요.</p>
              </div>
            </div>
          </div>
        </div>
      </main>

      {isInfluencerMode && !isProfileComplete && (
        <div className="fixed bottom-0 left-0 right-0 bg-white px-4 py-2 flex items-center gap-2">
          <button
            onClick={toggleFavorite}
            className="w-12 p-3 rounded-full hover:bg-gray-50 flex-shrink-0"
            aria-label="좋아요"
          >
            <svg
              className="w-6 h-6"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
              />
            </svg>
          </button>

          <Link href="/profile" className="flex-[3]">
            <Button className="w-full font-medium py-6 bg-[#7b68ee] hover:bg-[#6957d5] text-white">
              프로필을 완성하고 제안서 보내기
            </Button>
          </Link>
        </div>
      )}

      {isInfluencerMode && isProfileComplete && (
        <div className="fixed bottom-0 left-0 right-0 bg-white px-4 py-2 flex items-center gap-2">
          <button
            onClick={toggleFavorite}
            className="w-12 p-3 rounded-full hover:bg-gray-50 flex-shrink-0"
            aria-label="좋아요"
          >
            <svg
              className="w-6 h-6"
              fill={isFavorite ? "#7b68ee" : "none"}
              stroke={isFavorite ? "#7b68ee" : "currentColor"}
              viewBox="0 0 24 24"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
              />
            </svg>
          </button>

          <Button
            onClick={handleApply}
            disabled={isProposalSent}
            className={`flex-[3] font-medium py-6 ${
              isProposalSent
                ? "bg-gray-300 text-gray-600 cursor-not-allowed"
                : "bg-[#7b68ee] hover:bg-[#6957d5] text-white"
            }`}
          >
            {isProposalSent ? "제안서 전송 완료" : "제안서 보내기"}
          </Button>
        </div>
      )}

      {showProposalModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-end">
          <div className="bg-white rounded-t-3xl w-full max-h-[90vh] flex flex-col animate-slide-up">
            <div className="flex items-center justify-between p-4">
              <button onClick={() => setShowProposalModal(false)} className="text-gray-600">
                <X className="w-6 h-6" />
              </button>
              <h3 className="text-lg font-bold">제안서 보내기</h3>
              <div className="w-6"></div>
            </div>

            <div className="flex-1 overflow-y-auto p-4">
              <div className="space-y-4">
                <div className="bg-purple-50 rounded-lg overflow-hidden">
                  <div className="p-4 pb-3">
                    <h3 className="font-semibold text-gray-900 text-sm">제안서 작성 꿀팁</h3>
                  </div>

                  <div
                    className={`overflow-hidden transition-all duration-300 ${expandTips ? "max-h-[1000px]" : "max-h-[60px]"}`}
                  >
                    <div className="space-y-3 px-4 pb-3">
                      <div>
                        <div className="flex items-start gap-2">
                          <Lightbulb className="w-5 h-5 text-[#7b68ee] flex-shrink-0 mt-0.5" />
                          <div className="flex-1">
                            <p className="font-semibold text-sm text-gray-900">이 캠페인에 잘 어울리는 이유</p>
                            <ul className="text-xs text-gray-600 mt-1.5 space-y-1">
                              <li>• 캠페인에 관심이 생긴 계기</li>
                              <li>• 브랜드·제품과 콘텐츠의 연결 포인트</li>
                            </ul>
                            <p className="text-xs text-gray-600 rounded px-2 py-1.5 mt-2 italic">
                              예) 평소 ○○ 관련 콘텐츠를 자주 제작하고 있어 이번 캠페인과 잘 어울린다고 생각했어요.
                            </p>
                          </div>
                        </div>
                      </div>

                      <div>
                        <div className="flex items-start gap-2">
                          <Lightbulb className="w-5 h-5 text-[#7b68ee] flex-shrink-0 mt-0.5" />
                          <div className="flex-1">
                            <p className="font-semibold text-sm text-gray-900">콘텐츠 스타일과 활용 아이디어</p>
                            <ul className="text-xs text-gray-600 mt-1.5 space-y-1">
                              <li>• 어떤 형식으로 콘텐츠를 만들 계획인지</li>
                              <li>• 자연스럽게 보여줄 수 있는 방식</li>
                            </ul>
                            <p className="text-xs text-gray-600 rounded px-2 py-1.5 mt-2 italic">
                              예) 일상 브이로그 안에서 실제 사용 장면을 자연스럽게 담아 콘텐츠로 풀고 싶어요.
                            </p>
                          </div>
                        </div>
                      </div>

                      <div>
                        <div className="flex items-start gap-2">
                          <Lightbulb className="w-5 h-5 text-[#7b68ee] flex-shrink-0 mt-0.5" />
                          <div className="flex-1">
                            <p className="font-semibold text-sm text-gray-900">크리에이터의 강점과 차별점</p>
                            <ul className="text-xs text-gray-600 mt-1.5 space-y-1">
                              <li>• 콘텐츠의 특징</li>
                              <li>• 팔로워 반응이나 소통 방식</li>
                            </ul>
                            <p className="text-xs text-gray-600 rounded px-2 py-1.5 mt-2 italic">
                              예) 팔로워와의 댓글 소통이 활발하고, 솔직한 리뷰에 공감도가 높은 편이에요.
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={() => setExpandTips(!expandTips)}
                    className="w-full flex justify-center py-1.5 px-4 hover:bg-purple-100/50 transition-colors rounded-t-lg"
                  >
                    <span className="text-sm font-semibold text-[#7b68ee] flex items-center gap-1.5">
                      {expandTips ? (
                        <>
                          접기
                          <ChevronDown className="w-4 h-4 rotate-180" />
                        </>
                      ) : (
                        <>
                          더보기
                          <ChevronDown className="w-4 h-4" />
                        </>
                      )}
                    </span>
                  </button>
                </div>

                <div>
                  <label className="text-sm font-medium text-gray-700 mb-2 block">제안서 내용</label>
                  <Textarea
                    value={proposalText}
                    onChange={(e) => setProposalText(e.target.value)}
                    placeholder="인플루언서님만의 콘텐츠 스타일과 강점을 살려, 광고주님에게 어필할 제안서를 작성해보세요!"
                    className="min-h-[300px] resize-none"
                  />
                </div>
              </div>
            </div>

            <div className="p-4">
              <div className="flex gap-3">
                <Button
                  onClick={handleSubmitProposal}
                  disabled={!proposalText.trim() || isProposalSent}
                  className="flex-[3] bg-[#7b68ee] hover:bg-[#6957d5] text-white font-medium h-14 rounded-lg disabled:bg-gray-300 disabled:cursor-not-allowed"
                >
                  제안서 보내기
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {showMoreOptions && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-end" onClick={() => setShowMoreOptions(false)}>
          <div className="bg-white rounded-t-3xl w-full animate-slide-up" onClick={(e) => e.stopPropagation()}>
            <div className="p-4 space-y-2">
              <button
                onClick={handleHideCampaign}
                className="w-full text-left py-3 px-4 hover:bg-gray-50 rounded-lg text-gray-700"
              >
                이 게시물 숨기기
              </button>
              <button
                onClick={() => setShowMoreOptions(false)}
                className="w-full text-left py-3 px-4 hover:bg-gray-50 rounded-lg text-gray-500"
              >
                취소
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
