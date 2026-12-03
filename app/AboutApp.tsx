import React, { useEffect, useState } from "react";
import {
  View,
  ScrollView,
  TouchableOpacity,
  Linking,
} from "react-native";
import Svg, { Defs, RadialGradient, Rect, Stop } from "react-native-svg";
import Text from "@/src/components/ScaledText";
import { router } from "expo-router";
import {
  Easing,
  runOnJS,
  useAnimatedReaction,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { AnimatedCircle } from "../components/AnimatedCircle";
import {
  ChevronRight,
  Bug,
  Lightbulb,
  Atom,
  PawPrint,
  Palette,
  HardDrive,
  Languages,
  Database,
} from "@/src/components/icons";
import { useTranslation } from "react-i18next";
import { useAppStore } from "../store/useAppStore";
import { useModeTheme, useModeClasses } from "@/src/theme";
import { MODE_META } from "../components/ModeSelectionModal";

const RING_RADIUS = 30;
const RING_STROKE = 6;
const RING_SIZE = (RING_RADIUS + RING_STROKE) * 2;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;
const RING_CENTER = RING_SIZE / 2;

function ProgressRing({
  value,
  maxValue,
  color,
  trackColor,
  label,
  displayNumber,
  suffix = "",
}: {
  value: number;
  maxValue: number;
  color: string;
  trackColor: string;
  label: string;
  displayNumber: number;
  suffix?: string;
}) {
  const percentage = maxValue > 0 ? Math.min(value / maxValue, 1) : 0;

  const count = useSharedValue(0);
  const [displayText, setDisplayText] = useState("0");

  useEffect(() => {
    setDisplayText(`${Math.round(displayNumber)}${suffix}`);
    count.value = withTiming(displayNumber, {
      duration: 1200,
      easing: Easing.out(Easing.cubic),
    });
  }, [count, displayNumber, suffix]);

  useAnimatedReaction(
    () => count.value,
    (current) => {
      runOnJS(setDisplayText)(`${Math.round(current)}${suffix}`);
    },
  );

  return (
    <View className="flex-1 items-center mx-1">
      <View className="items-center justify-center relative">
        <AnimatedCircle
          size={RING_SIZE}
          center={RING_CENTER}
          radius={RING_RADIUS}
          strokeWidth={RING_STROKE}
          circumference={RING_CIRCUMFERENCE}
          stroke={color}
          trackColor={trackColor}
          percentage={percentage}
        />
        <Text style={{ color }} className="text-lg font-bold absolute">
          {displayText}
        </Text>
      </View>
      <Text className="text-slate-400 text-xs mt-2 text-center">{label}</Text>
    </View>
  );
}

export default function AboutApp() {
  const { t } = useTranslation();
  const { isDarkMode, mode, language, tasks, habits } = useAppStore();
  const { palette } = useModeTheme();
  const mc = useModeClasses();

  const accentHex = palette.accentText;

  const screenColor = isDarkMode ? "#0F172A" : "#F7F8FC";

  const cardSurfaceColor = isDarkMode
    ? "rgba(255,255,255,0.03)"
    : "rgba(0,0,0,0.03)";
  const cardSurfaceBorderColor = isDarkMode
    ? "rgba(255,255,255,0.07)"
    : "rgba(0,0,0,0.07)";

  const accentText = isDarkMode ? mc.darkInteractiveText : mc.textHeader;

  const iconContainerBg = isDarkMode ? mc.darkAccentSoft : mc.accentSoft;

  const titleText = isDarkMode ? "text-gray-100" : "text-gray-800";

  const mutedText = isDarkMode ? "text-slate-500" : "text-gray-400";

  const techStack = [
    { name: "React Native & Expo", category: t("about.framework"), icon: Atom },
    { name: "Zustand", category: t("about.state-management"), icon: PawPrint },
    { name: "Tailwind CSS", category: t("about.design-engine"), icon: Palette },
    { name: "MMKV", category: t("about.local-storage"), icon: HardDrive },
    { name: "Supabase", category: t("about.Database"), icon: Database },
    { name: "i18next", category: t("about.i18n"), icon: Languages },
  ];

  const completedTasks = tasks.filter((t) => t.completed).length;
  const totalTasks = tasks.length;
  const today = new Date().toDateString();
  const completedHabitsToday = habits.filter(
    (h) =>
      h.lastCompletedDate &&
      new Date(h.lastCompletedDate).toDateString() === today,
  ).length;
  const totalActiveHabits = habits.length;
  const stabilityPct =
    totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  const ringTrack = isDarkMode ? "#475569" : "#E2E8F0";
  const ringStabilityColor = palette.accentText;
  const ringTasksColor = palette.secondary;
  const ringHabitsColor = palette.accentText;
  const stabilityLabel =
    mode === "study" ? t("about.stabilityStudy") : t("about.stability");

  const BackChevron = language === "ar" ? ChevronRight : ChevronRight;

  return (
    <View className="flex-1" style={{ backgroundColor: screenColor }}>
      <Svg
        pointerEvents="none"
        width="100%"
        height={320}
        style={{ position: "absolute", top: 0, left: 0 }}
      >
        <Defs>
          <RadialGradient id="aboutModeGlow" cx="50%" cy="0%" rx="80%" ry="100%">
            <Stop
              offset="0%"
              stopColor={palette.accent}
              stopOpacity={isDarkMode ? "0.14" : "0.05"}
            />
            <Stop offset="100%" stopColor={palette.accent} stopOpacity="0" />
          </RadialGradient>
        </Defs>
        <Rect width="100%" height={320} fill="url(#aboutModeGlow)" />
      </Svg>

      <View className="pt-14 pb-2 px-4">
        <View className="flex-row items-center justify-between">
          <TouchableOpacity
            onPress={() => router.back()}
            className={`p-3 rounded-2xl `}
          >
            <BackChevron size={22} color={accentHex} />
          </TouchableOpacity>
          <Text
            className={`text-lg font-bold flex-1 text-center ${accentText}`}
          >
            {t("about.appTitle")}
          </Text>
          <View className="w-12" />
        </View>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} className="flex-1 px-4">
        <View className="items-center my-6">
          <View
            className={`w-20 h-20 rounded-2xl items-center justify-center mb-3`}
          >
            {(() => {
              const ModeIcon = MODE_META[mode].icon;
              return <ModeIcon size={40} color={accentHex} />;
            })()}
          </View>
          <Text className={`text-2xl font-black ${accentText} tracking-widest`}>
            BrainCode
          </Text>
          <View
            className={`${iconContainerBg} px-3 py-1 rounded-full mt-3`}
            style={{ borderWidth: 1, borderColor: `${accentHex}30` }}
          >
            <Text className={`${accentText} text-xs font-medium`}>
              {t("about.appVersion")}
            </Text>
          </View>
        </View>

        <Text
          className={`text-lg font-bold ${accentText} mb-4 ${language === "ar" ? "text-left" : "text-right"}`}
        >
          {t("about.stats")}
        </Text>
        <View className="flex-row justify-between mb-6 px-1">
          <ProgressRing
            value={stabilityPct}
            maxValue={100}
            color={ringStabilityColor}
            trackColor={ringTrack}
            label={stabilityLabel}
            displayNumber={stabilityPct}
            suffix="%"
          />
          <ProgressRing
            value={completedTasks}
            maxValue={Math.max(totalTasks, 1)}
            trackColor={ringTrack}
            color={
              completedTasks === 0
                ? "#64748b"
                : completedTasks === totalTasks
                  ? ringTasksColor
                  : ringTasksColor
            }
            label={t("about.completedTasks")}
            displayNumber={completedTasks}
          />
          <ProgressRing
            value={completedHabitsToday}
            maxValue={Math.max(totalActiveHabits, 1)}
            trackColor={ringTrack}
            color={ringHabitsColor}
            label={t("about.todayHabits")}
            displayNumber={completedHabitsToday}
            suffix={`/${totalActiveHabits}`}
          />
        </View>

        <Text
          className={`text-lg font-bold ${accentText} mb-4 ${language === "ar" ? "text-left" : "text-right"}`}
        >
          {t("about.tools used")}
        </Text>
        <View className="flex-row flex-wrap justify-around gap-2 mb-3">
          {techStack.map((tech) => {
            const TechIcon = tech.icon;
            return (
              <View
                key={tech.name}
                className="w-[47%] border p-3 rounded-3xl items-center justify-center"
                style={{
                  backgroundColor: cardSurfaceColor,
                  borderColor: cardSurfaceBorderColor,
                }}
              >
                <TechIcon size={24} color={accentHex} />
                <Text
                  className={`${titleText} font-bold text-sm mt-1 mb-0.5 text-center`}
                >
                  {tech.name}
                </Text>
                <Text className={`${mutedText} text-xs text-center`}>
                  {tech.category}
                </Text>
              </View>
            );
          })}
        </View>

        <Text
          className={`text-lg font-bold ${accentText} mb-4 ${language === "ar" ? "text-left" : "text-right"}`}
        >
          {t("about.supportFeedback")}
        </Text>
        <View className="mb-6">
          <TouchableOpacity
            onPress={() =>
              Linking.openURL(
                "mailto:abdulrahman.dev25@gmail.com?subject=BrainCode Bug Report",
              )
            }
            activeOpacity={0.8}
            className="border rounded-2xl p-5 flex-row items-center justify-between mb-3"
            style={{
              backgroundColor: cardSurfaceColor,
              borderColor: cardSurfaceBorderColor,
            }}
          >
            <View
              className={`flex-row items-center flex-1 ${language === "ar" ? "flex-row" : "flex-row-reverse"}`}
            >
              <View
                className={`w-10 h-10 rounded-xl ${iconContainerBg} items-center justify-center`}
              >
                <Bug size={20} color={accentHex} />
              </View>
              <View
                className={`mx-3 flex-1 ${language === "ar" ? "items-start" : "items-end"}`}
              >
                <Text
                  className={`${titleText} font-semibold text-sm ${language === "ar" ? "text-left" : "text-right"}`}
                >
                  {t("about.reportBug")}
                </Text>
              </View>
            </View>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() =>
              Linking.openURL(
                "mailto:abdulrahman.dev25@gmail.com?subject=BrainCode Feature Suggestion",
              )
            }
            activeOpacity={0.8}
            className="border rounded-2xl p-5 flex-row items-center justify-between"
            style={{
              backgroundColor: cardSurfaceColor,
              borderColor: cardSurfaceBorderColor,
            }}
          >
            <View
              className={`flex-row items-center flex-1 ${language === "ar" ? "flex-row" : "flex-row-reverse"}`}
            >
              <View
                className={`w-10 h-10 rounded-xl ${iconContainerBg} items-center justify-center`}
              >
                <Lightbulb size={20} color={accentHex} />
              </View>
              <View
                className={`mx-3 flex-1 ${language === "ar" ? "items-start" : "items-end"}`}
              >
                <Text
                  className={`${titleText} font-semibold text-sm ${language === "ar" ? "text-left" : "text-right"}`}
                >
                  {t("about.suggestFeature")}
                </Text>
              </View>
            </View>
          </TouchableOpacity>
        </View>

        <View className="items-center mb-10">
          <Text className={`${mutedText} text-sm text-center`}>
            {t("about.developedBy")}
          </Text>
          <Text className="text-slate-600 text-xs mt-2">
            {t("about.copyright")}
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}
