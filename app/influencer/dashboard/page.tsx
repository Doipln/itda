"use client"

import { TopHeader } from "@/components/top-header"
import { Button } from "@/components/ui/button"
import { Users, ChevronRight, Check, Instagram, BookOpen } from "lucide-react"
import { useCampaigns } from "@/lib/campaign-store"
import { Carousel, CarouselContent, CarouselItem, type CarouselApi } from "@/components/ui/carousel"
import { useState, useEffect } from "react"
import Link from "next/link"
import { Drawer, DrawerContent, DrawerFooter, DrawerClose } from "@/components/ui/drawer"
import { allInfluencers } from "@/lib/influencer-store"

export default function InfluencerDashboard() {
  const { campaigns } = useCampaigns()
  const [carouselApi, setCarouselApi] = useState<CarouselApi>()
  const [canScrollNext, setCanScrollNext] = useState(false)
  const [isReportOpen, setIsReportOpen] = useState(false)

  const [currentBannerIndex, setCurrentBannerIndex] = useState(0)
  const [bannerApi, setBannerApi] = useState<CarouselApi>()

  const bannerSlides = [
    {
      id: 1,
      title: "인플루언서 협업 시작하기",
      description: "브랜드와 협업하고 수익을 창출하세요",
      color: "bg-gradient-to-r from-purple-500 to-pink-500",
    },
    {
      id: 2,
      title: "프로필 완성하고 더 많은 제안 받기",
      description: "프로필을 완성하면 더 많은 캠페인 제안을 받을 수 있어요",
      color: "bg-gradient-to-r from-blue-500 to-cyan-500",
    },
    {
      id: 3,
      title: "새로운 캠페인 둘러보기",
      description: "지금 진행중인 다양한 캠페인을 확인해보세요",
      color: "bg-gradient-to-r from-orange-500 to-red-500",
    },
  ]

  useEffect(() => {
    if (!bannerApi) {
      return
    }

    const interval = setInterval(() => {
      if (bannerApi.canScrollNext()) {
        bannerApi.scrollNext()
      } else {
        bannerApi.scrollTo(0)
      }
    }, 5000)

    bannerApi.on("select", () => {
      setCurrentBannerIndex(bannerApi.selectedScrollSnap())
    })

    return () => {
      clearInterval(interval)
    }
  }, [bannerApi])

  const getNegotiationText = (campaign: any) => {
    if (campaign.isDealPossible) {
      return { text: "딜 가능", color: "text-[#7b68ee] bg-[#7b68ee]/10" }
    }
    if (campaign.negotiationOption === "yes") {
      return { text: "협의 가능", color: "text-gray-400 bg-gray-100" }
    } else if (campaign.negotiationOption === "no") {
      return { text: "협의 불가", color: "text-gray-400 bg-gray-100" }
    }
    return null
  }

  const getVisitTypeBadge = (campaign: any) => {
    if (campaign.visitType === "visit") {
      return {
        icon: Users,
        text: "방문형",
      }
    } else if (campaign.visitType === "non-visit") {
      return {
        icon: Users,
        text: "비방문형",
      }
    }
    return null
  }

  const ProfileCard = ({ influencer }: { influencer: any }) => {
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
        setInstagramVerified(influencer.instagramVerified)
        setBlogVerified(influencer.blogVerified)
      }
    }, [influencer.id, influencer.instagramVerified, influencer.blogVerified])

    const displayHashtags = influencer.hashtags.slice(0, 2)
    const remainingCount = influencer.hashtags.length - 2
    const hasAnyVerification = instagramVerified || blogVerified

    return (
      <div className="bg-transparent rounded-2xl overflow-hidden p-0 min-w-[160px] w-[160px]">
        <div className="p-0">
          <Link href={`/influencers/${influencer.id}`}>
            <div className="relative">
              <div className="w-full aspect-[4/3] bg-white relative overflow-hidden rounded-2xl">
                <img
                  src={influencer.avatar || "/placeholder.svg"}
                  alt={influencer.name}
                  className="w-full h-full object-cover"
                />
                <div className="absolute bottom-2 left-2">
                  <span className="bg-white/90 text-[#7b68ee] font-semibold text-xs px-2 py-1 rounded-md">
                    {influencer.category}
                  </span>
                </div>
              </div>

              <div className="py-2">
                <div className="flex items-center gap-1 mb-1">
                  <h3 className="font-semibold text-sm">{influencer.name}</h3>
                  {influencer.verified && (
                    <div className="w-4 h-4 bg-[#7b68ee] rounded-full flex items-center justify-center">
                      <Check className="w-2.5 h-2.5 text-white stroke-[4]" />
                    </div>
                  )}
                </div>

                {!hasAnyVerification && (
                  <div className="flex flex-wrap gap-1 items-center">
                    {displayHashtags.map((tag, index) => (
                      <span key={index} className="text-xs text-blue-500">
                        {tag}
                      </span>
                    ))}
                    {remainingCount > 0 && <span className="text-xs text-blue-500">+{remainingCount}</span>}
                  </div>
                )}

                {hasAnyVerification && (
                  <>
                    <div className="flex items-center gap-4 text-xs mb-1">
                      <span className="flex items-center gap-1 text-black font-semibold">
                        <Users className="w-3 h-3 text-gray-400" />
                        <span className="text-sm">{influencer.followersDisplay}</span>
                      </span>
                      <span className="flex items-center gap-1 text-black font-semibold">
                        <Users className="w-3 h-3 text-gray-400" />
                        <span className="text-sm">{influencer.averageLikes || influencer.engagement}</span>
                      </span>
                    </div>

                    <div className="flex flex-wrap gap-1 items-center mb-2">
                      {displayHashtags.map((tag, index) => (
                        <span key={index} className="text-xs text-blue-500">
                          {tag}
                        </span>
                      ))}
                      {remainingCount > 0 && <span className="text-xs text-blue-500">+{remainingCount}</span>}
                    </div>
                  </>
                )}

                {(instagramVerified || blogVerified) && (
                  <div className="flex items-center gap-2">
                    {instagramVerified && <Instagram className="w-3.5 h-3.5 text-[#E1306C]" />}
                    {blogVerified && <BookOpen className="w-3.5 h-3.5 text-[#03C75A]" />}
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
    localStorage.setItem("influencer_mode", "true")
  }, [])

  useEffect(() => {
    if (!carouselApi) {
      return
    }

    const updateScrollState = () => {
      setCanScrollNext(carouselApi.canScrollNext())
    }

    updateScrollState()
    carouselApi.on("select", updateScrollState)

    return () => {
      carouselApi.off("select", updateScrollState)
    }
  }, [carouselApi])

  const hotInfluencers = allInfluencers.slice(0, 4)

  console.log("[v0] Dashboard - Total campaigns:", campaigns.length)
  console.log(
    "[v0] Dashboard - Campaigns data:",
    campaigns.map((c) => ({
      id: c.id,
      title: c.title,
      status: c.status,
      applicants: c.applicants,
    })),
  )

  const activeCampaigns = campaigns
    .filter((campaign) => campaign.status === "진행중")
    .sort((a, b) => (b.applicants || 0) - (a.applicants || 0))
    .slice(0, 3)

  console.log("[v0] Dashboard - Filtered active campaigns:", activeCampaigns.length)
  console.log(
    "[v0] Dashboard - Active campaigns:",
    activeCampaigns.map((c) => ({
      id: c.id,
      title: c.title,
      applicants: c.applicants,
    })),
  )

  return (
    <div className="min-h-screen bg-white pb-20">
      <TopHeader />

      <main className="px-4 py-6 space-y-12">
        <section className="relative -mx-4">
          <Carousel
            setApi={setBannerApi}
            opts={{
              align: "start",
              loop: true,
            }}
            className="w-full"
          >
            <CarouselContent>
              {bannerSlides.map((slide) => (
                <CarouselItem key={slide.id}>
                  <div
                    className={`${slide.color} h-36 rounded-2xl mx-4 p-6 flex flex-col justify-center text-white relative`}
                  >
                    <h3 className="text-xl font-bold mb-2">{slide.title}</h3>
                    <p className="text-sm opacity-90">{slide.description}</p>
                  </div>
                </CarouselItem>
              ))}
            </CarouselContent>
          </Carousel>

          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-1.5 z-10">
            {bannerSlides.map((_, index) => (
              <button
                key={index}
                onClick={() => bannerApi?.scrollTo(index)}
                className={`h-1.5 rounded-full transition-all ${
                  index === currentBannerIndex ? "w-6 bg-white" : "w-1.5 bg-white/50"
                }`}
              />
            ))}
          </div>
        </section>

        <section>
          <div className="flex items-center justify-between mb-1">
            <h2 className="text-lg font-bold text-foreground">지금 주목받는 캠페인</h2>
            <Button
              variant="ghost"
              size="sm"
              className="text-gray-400 hover:text-gray-600 text-xs px-2 py-1 h-7 -mr-2 transition-colors duration-200"
            >
              <Link href="/influencer/trending-campaigns" className="flex items-center gap-1">
                더보기 <ChevronRight className="w-3 h-3 -ml-0.5" />
              </Link>
            </Button>
          </div>
          <p className="text-sm text-muted-foreground mb-4">인플루언서들의 관심을 많이 받은 캠페인이에요.</p>
          <div className="border-t border-gray-200">
            {activeCampaigns.length > 0 ? (
              activeCampaigns.map((campaign, index) => (
                <div key={campaign.id}>
                  {index === 0 && <div className="border-b border-gray-100" />}
                  <div className="pt-4 pb-8 hover:bg-gray-50 transition-colors duration-200 cursor-pointer relative">
                    <Link href={`/campaigns/${campaign.id}`} className="block">
                      <div className="flex items-start gap-3">
                        <div className="w-28 h-28 bg-gray-100 rounded-lg overflow-hidden flex-shrink-0 self-start">
                          <img
                            src={campaign.thumbnail || "/placeholder.svg"}
                            alt={campaign.title}
                            className="w-full h-full object-cover"
                          />
                        </div>

                        <div className="flex-1 flex flex-col min-w-0">
                          <div className="flex items-start justify-between gap-2 mb-0.5">
                            <h3 className="font-semibold text-sm text-black leading-tight truncate flex-1">
                              {campaign.title}
                            </h3>
                          </div>

                          <div className="space-y-0.5 mt-0.5">
                            <div className="flex items-center gap-2">
                              <p className="text-base font-bold text-black">{campaign.reward}</p>
                              {getNegotiationText(campaign) && (
                                <span
                                  className={`text-xs px-2 py-0.5 rounded-full ${getNegotiationText(campaign).color}`}
                                >
                                  {getNegotiationText(campaign).text}
                                </span>
                              )}
                            </div>

                            {campaign.recruitCount && (
                              <div className="flex items-center gap-2">
                                <p className="text-sm text-gray-600">
                                  <span className="text-sm text-[#7b68ee] font-semibold">
                                    {campaign.confirmedApplicants ?? 0}
                                  </span>
                                  <span className="text-sm">/{campaign.recruitCount}</span>{" "}
                                  <span className="text-xs text-gray-500">명 모집중</span>
                                </p>
                                {Number(campaign.confirmedApplicants ?? 0) > 0 &&
                                Number(campaign.recruitCount) > 0 &&
                                Number(campaign.confirmedApplicants ?? 0) / Number(campaign.recruitCount) >= 0.7 ? (
                                  <span className="text-orange-500 text-[10px] font-medium">마감 임박</span>
                                ) : null}
                              </div>
                            )}

                            <div className="flex items-center gap-1.5 mt-1.5">
                              <span className="bg-[#7b68ee]/10 text-[#7b68ee] font-medium text-[10px] px-1.5 py-0.5 rounded">
                                {campaign.category}
                              </span>
                              {getVisitTypeBadge(campaign) && (
                                <span className="bg-gray-100 text-gray-600 font-medium text-[10px] px-1.5 py-0.5 rounded">
                                  {getVisitTypeBadge(campaign).text}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="absolute bottom-6 right-0 flex items-center gap-1">
                        <Users className="w-3.5 h-3.5 text-gray-400" />
                        {Number(campaign.applicants ?? 0) > 0 ? (
                          <span className="text-xs font-semibold text-gray-400">{campaign.applicants}</span>
                        ) : null}
                      </div>
                    </Link>
                  </div>
                  {index < activeCampaigns.length - 1 && <div className="border-b border-gray-100" />}
                </div>
              ))
            ) : (
              <div className="text-center py-8">
                <p className="text-muted-foreground">현재 주목받는 캠페인이 없습니다.</p>
              </div>
            )}
          </div>
        </section>

        <section>
          <div className="flex items-center justify-between mb-1">
            <h2 className="text-lg font-bold text-foreground">지금 핫한 인플루언서</h2>
            <Button
              variant="ghost"
              size="sm"
              className="text-gray-400 hover:text-gray-600 text-xs px-2 py-1 h-7 -mr-2 transition-colors duration-200"
            >
              <Link href="/influencer/trending-influencers" className="flex items-center gap-1">
                더보기 <ChevronRight className="w-3 h-3 -ml-0.5" />
              </Link>
            </Button>
          </div>
          <p className="text-sm text-muted-foreground mb-4">잇다에서 협업을 진행한 인플루언서에요.</p>

          <div className="relative">
            <Carousel
              setApi={setCarouselApi}
              opts={{
                align: "start",
                loop: false,
                dragFree: true,
                containScroll: false,
              }}
              className="w-full"
            >
              <CarouselContent className="-ml-4">
                {hotInfluencers.map((influencer) => (
                  <CarouselItem key={influencer.id} className="pl-4 basis-auto">
                    <ProfileCard influencer={influencer} />
                  </CarouselItem>
                ))}
              </CarouselContent>
            </Carousel>
          </div>
        </section>
      </main>

      <Drawer open={isReportOpen} onOpenChange={setIsReportOpen}>
        <DrawerContent className="rounded-t-3xl [&>div:first-child]:hidden">
          <div className="flex justify-center pt-4 pb-2">
            <div className="w-12 h-1 bg-gray-300 rounded-full" />
          </div>
          <div className="px-4 pt-2 pb-4 space-y-6">
            <div className="space-y-2">
              <button
                onClick={() => {
                  setIsReportOpen(false)
                }}
                className="w-full text-left px-4 py-3 rounded-lg text-base transition-colors bg-white text-red-500 hover:bg-red-50"
              >
                신고하기
              </button>
            </div>
          </div>
          <DrawerFooter className="pt-3 pb-6 border-t border-gray-100">
            <DrawerClose asChild>
              <Button variant="outline" className="w-full bg-transparent h-12">
                취소
              </Button>
            </DrawerClose>
          </DrawerFooter>
        </DrawerContent>
      </Drawer>
    </div>
  )
}
