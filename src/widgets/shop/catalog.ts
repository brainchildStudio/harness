// 쇼핑 분야의 분류와 위젯 목록. 사는 사람 쪽 화면이에요.
import type { Category, Domain, Entry } from "@/catalog/types";
import { CartWidget } from "./cart";
import { DeliveryTrackWidget } from "./delivery";
import { LiveShopWidget } from "./live";
import { PerkWalletWidget } from "./perk";
import { PriceWatchWidget } from "./price";

export const domain: Domain = { slug: "shop", name: "쇼핑", order: 5 };

export const categories: Array<Category> = [
  { name: "장바구니", slug: "cart" },
  { name: "가격", slug: "price" },
  { name: "배송", slug: "delivery" },
  { name: "혜택", slug: "perk" },
  { name: "라이브", slug: "live" },
];

export const entries: Entry[] = [
  { id: "cart", file: "shop/cart", title: "장바구니", description: "수량을 바꾸면 합계가 굴러가고 무료 배송까지 남은 금액 막대가 차올라요. 넘기면 배송비 줄이 사라지고 달성 표시가 떠요", size: "large", category: "cart", tokens: ["widget.surface", "accent.default", "accent.soft", "status.positive", "button.radius"], Component: CartWidget },
  { id: "price-watch", file: "shop/price", title: "최저가 추적", description: "30일 가격 선이 그려지고 지금 가격이 흔들려요. 알림가 아래로 내려오면 알림이 떠요", size: "medium", category: "price", tokens: ["widget.surface", "series.1", "status.warning", "accent.soft"], Component: PriceWatchWidget },
  { id: "delivery-track", file: "shop/delivery", title: "배송 추적", description: "단계 타임라인 위로 택배가 다음 지점으로 움직이고 도착 예상 시간이 줄어요", size: "medium", category: "delivery", tokens: ["widget.surface", "accent.default", "accent.soft", "line.strong"], Component: DeliveryTrackWidget },
  { id: "perk-wallet", file: "shop/perk", title: "쿠폰 · 포인트", description: "쿠폰 카드를 넘기면 적용가가 굴러가고 포인트가 조금씩 쌓여요", size: "small", category: "perk", tokens: ["widget.surface", "accent.soft", "trend.up-soft", "trend.down-soft"], Component: PerkWalletWidget },
  { id: "live-shop", file: "shop/live", title: "라이브 방송", description: "시청자 수가 굴러가고 하트가 떠올라요. 한정 수량이 줄다가 임박하면 색이 바뀌어요", size: "medium", category: "live", tokens: ["widget.surface", "accent.soft", "status.negative", "button.radius"], Component: LiveShopWidget },
];
