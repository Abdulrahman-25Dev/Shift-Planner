import React, {
  forwardRef,
  useMemo,
  useCallback,
  useState,
  useEffect,
} from "react";
import {
  View,
  TextInput,
  TouchableOpacity,
  Pressable,
} from "react-native";
import Text from "@/src/components/ScaledText";
import {
  BottomSheetModal,
  BottomSheetView,
  BottomSheetBackdrop,
  BottomSheetTextInput,
} from "@gorhom/bottom-sheet";
import { Task, Priority, useAppStore } from "../../store/useAppStore";
import { Ionicons, Calendar, Clock, Flame } from "@/src/components/icons";
import { LinearGradient } from "expo-linear-gradient";
import DateSheet from "../../components/DateSheet";
import TimeSheet from "../../components/TimeSheet";
import ConfirmationModal from "../../components/ConfirmationModal";
import { useTranslation } from "react-i18next";
import { useModeTheme, useModeClasses } from "@/src/theme";

interface DetailsSheetProps {
  itemId: string | null;
}

const getLast14Days = (): Date[] => {
  const days: Date[] = [];
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  for (let i = 13; i >= 0; i--) {
    const date = new Date(today);
    date.setDate(today.getDate() - i);
    days.push(date);
  }
  return days;
};

export const DetailsSheet = forwardRef<BottomSheetModal, DetailsSheetProps>(
  ({ itemId }, ref) => {
    const {
      tasks,
      habits,
      isDarkMode,
      updateTask,
      updateHabit,
      removeTask,
      removeHabit,
      language,
    } = useAppStore();
    const { t } = useTranslation();
    const { palette } = useModeTheme();
    const mc = useModeClasses();

    const task = useMemo(
      () => tasks.find((t) => t.id === itemId),
      [tasks, itemId],
    );
    const habit = useMemo(
      () => habits.find((h) => h.id === itemId),
      [habits, itemId],
    );

    const last14Days = useMemo(() => {
      const streakCount = habit?.streak ?? 0;
      const lit = Math.min(streakCount, 14);
      return getLast14Days()
        .map((d, i) => ({
          key: d.toDateString(),
          status: i < lit ? "completed" : "skipped",
        }))
        .reverse();
    }, [habit]);

    const item = task || habit;
    const isHabit = !!habit;

    const dateSheetRef = React.useRef<BottomSheetModal>(null);
    const timeSheetRef = React.useRef<BottomSheetModal>(null);
    const [deleteModalVisible, setDeleteModalVisible] = useState(false);
    const [descHeight, setDescHeight] = useState(48);
    const [showDescription, setShowDescription] = useState(false);

    useEffect(() => {
      setShowDescription(Boolean(item?.description?.trim()));
    }, [item?.id, item?.description]);

    const handleDelete = useCallback(() => {
      if (!item) return;
      if (isHabit) {
        removeHabit(item.id);
      } else {
        removeTask(item.id);
      }
      setDeleteModalVisible(false);
      // @ts-ignore
      ref.current?.dismiss();
    }, [isHabit, item, removeHabit, removeTask, ref]);

    const snapPoints = useMemo(() => ["88%"], []);

    const renderBackdrop = useCallback(
      (props: any) => (
        <BottomSheetBackdrop
          {...props}
          disappearsOnIndex={-1}
          appearsOnIndex={0}
        />
      ),
      [],
    );

    // أنماط الزجاج الشفاف المتناسقة مع الوضع الليلي والنهاري
    const glassFieldStyle = useMemo(
      () => ({
        backgroundColor: isDarkMode
          ? "rgba(255, 255, 255, 0.06)"
          : "rgba(255, 255, 255, 0.68)",
        borderWidth: 1,
        borderColor: isDarkMode
          ? "rgba(255, 255, 255, 0.14)"
          : "rgba(15, 23, 42, 0.09)",
        borderTopColor: isDarkMode
          ? "rgba(255, 255, 255, 0.24)"
          : "rgba(255, 255, 255, 0.95)",
      }),
      [isDarkMode],
    );

    const activeGlassPillStyle = useMemo(
      () => ({
        backgroundColor: isDarkMode ? palette.interactive : palette.header,
        borderWidth: 1,
        borderColor: isDarkMode
          ? "rgba(255, 255, 255, 0.22)"
          : "rgba(255, 255, 255, 0.35)",
      }),
      [isDarkMode, palette.interactive, palette.header],
    );

    const activePillTextColor = isDarkMode ? palette.onInteractive : "#FFFFFF";

    const textColorStyle = useMemo(
      () => ({
        color: isDarkMode ? "#F8FAFC" : "#0F172A",
      }),
      [isDarkMode],
    );

    const mutedTextStyle = useMemo(
      () => ({
        color: isDarkMode ? "rgba(248, 250, 252, 0.68)" : "rgba(15, 23, 42, 0.62)",
      }),
      [isDarkMode],
    );

    const placeholderColor = isDarkMode
      ? "rgba(226, 232, 240, 0.58)"
      : "rgba(15, 23, 42, 0.48)";

    if (!item) return null;

    const taskDueDate = !isHabit ? (item as Task).dueDate : undefined;
    const taskReminderTime = item.reminderTime;

    const scheduleSource =
      taskDueDate !== undefined
        ? new Date(taskDueDate)
        : taskReminderTime
          ? new Date(taskReminderTime)
          : null;
    const validScheduleDate =
      scheduleSource && !Number.isNaN(scheduleSource.getTime())
        ? scheduleSource
        : null;

    const dateSummary = validScheduleDate
      ? validScheduleDate.toLocaleDateString(
          language === "ar" ? "ar-SA" : "en-US",
          {
            day: "numeric",
            month: "short",
          },
        )
      : t("task.noDate");

    const timeSummary = validScheduleDate
      ? validScheduleDate.toLocaleTimeString(
          language === "ar" ? "ar-SA" : "en-US",
          {
            hour: "2-digit",
            minute: "2-digit",
            hour12: true,
          },
        )
      : "";

    const accentText = isDarkMode ? mc.darkInteractiveText : mc.textHeader;
    const iconColor = isDarkMode ? palette.accentText : palette.header;

    return (
      <BottomSheetModal
        ref={ref}
        index={0}
        snapPoints={snapPoints}
        keyboardBehavior="fillParent"
        backgroundStyle={{
          backgroundColor: isDarkMode ? "#0B1918" : "#F3F7F6",
          borderRadius: 40,
        }}
        backdropComponent={renderBackdrop}
        handleIndicatorStyle={{
          backgroundColor: isDarkMode
            ? "rgba(255,255,255,0.25)"
            : "rgba(15,23,42,0.2)",
          width: 44,
        }}
        keyboardBlurBehavior="restore"
      >
        <BottomSheetView className="flex-1 p-6">
          {/* العنوان */}
          <View className="mb-5">
            <Text
              className={`font-bold mb-2.5 ${accentText} ${
                language === "ar" ? "text-left" : "text-right"
              }`}
            >
              {isHabit ? t("details.title habit") : t("details.title task")}
            </Text>
            <TextInput
              value={item.title}
              onChangeText={(text) =>
                isHabit
                  ? updateHabit(item.id, { title: text })
                  : updateTask(item.id, { title: text })
              }
              className="text-base font-black px-4 py-3.5 rounded-2xl"
              style={[
                glassFieldStyle,
                textColorStyle,
                { textAlign: language === "ar" ? "right" : "left" },
              ]}
              placeholder={
                isHabit
                  ? t("details.habit title placeholder")
                  : t("details.task title placeholder")
              }
              placeholderTextColor={placeholderColor}
            />
          </View>

          {/* الوصف: مخفي افتراضياً إذا كان فارغاً ويظهر بزر زجاجي لإضافته */}
          {showDescription ? (
            <View className="mb-5">
              <Text
                className={`font-bold mb-2 ${accentText} ${
                  language === "ar" ? "text-left" : "text-right"
                }`}
              >
                {t("details.description " + (isHabit ? "habit" : "task"))}
              </Text>
              <BottomSheetTextInput
                multiline
                autoFocus={!item.description?.trim()}
                value={item.description}
                onChangeText={(text) =>
                  isHabit
                    ? updateHabit(item.id, { description: text })
                    : updateTask(item.id, { description: text })
                }
                onContentSizeChange={(e) =>
                  setDescHeight(e.nativeEvent.contentSize.height)
                }
                placeholder={t(
                  "details.description " +
                    (isHabit ? "habit placeholder" : "task placeholder"),
                )}
                placeholderTextColor={placeholderColor}
                className="px-4 py-3.5 text-sm rounded-2xl font-semibold"
                style={[
                  glassFieldStyle,
                  textColorStyle,
                  {
                    minHeight: 48,
                    height: Math.max(48, descHeight),
                    textAlign: language === "ar" ? "right" : "left",
                  },
                ]}
                textAlignVertical="top"
              />
            </View>
          ) : (
            <View className="mb-5">
              <TouchableOpacity
                onPress={() => setShowDescription(true)}
                className="px-4 py-3 rounded-2xl items-center justify-center"
                style={glassFieldStyle}
              >
                <Text className="text-xs font-bold" style={mutedTextStyle}>
                  +{" "}
                  {t("details.description " + (isHabit ? "habit" : "task"))}
                </Text>
              </TouchableOpacity>
            </View>
          )}

          {/* سجل الإنجاز للعادة */}
          {isHabit && (
            <View className="p-4 rounded-2xl mb-5" style={glassFieldStyle}>
              <View className="items-center justify-between mb-3 flex-row">
                <Text
                  className={`font-bold ${accentText} ${
                    language === "ar" ? "text-left" : "text-right"
                  }`}
                >
                  {t("details.achievement history")}
                </Text>
              </View>

              <View className="flex-row items-center gap-[3px]">
                {last14Days.map((day) => {
                  if (day.status === "completed") {
                    return (
                      <LinearGradient
                        key={day.key}
                        colors={[palette.secondary, palette.accent]}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 1 }}
                        className="flex-1 aspect-square rounded-[4px]"
                      />
                    );
                  }
                  if (day.status === "skipped") {
                    return (
                      <View
                        key={day.key}
                        className={`flex-1 aspect-square rounded-[4px] ${
                          isDarkMode ? "bg-gray-600/60" : "bg-gray-400/50"
                        }`}
                      />
                    );
                  }
                  return (
                    <View
                      key={day.key}
                      className={`flex-1 aspect-square rounded-[4px] border ${
                        isDarkMode ? "border-gray-500/50" : "border-gray-400/40"
                      }`}
                    />
                  );
                })}
              </View>

              <View
                className={`items-center justify-between mt-3 ${
                  language === "ar" ? "flex-row-reverse" : "flex-row"
                }`}
              >
                <View className="flex-row items-center gap-1">
                  <Flame size={20} color="#FF8400" />
                  <Text className="text-xl font-black text-orange-600">
                    {habit.streak}
                  </Text>
                </View>
                <View
                  className={
                    language === "ar" ? "items-start" : "items-end"
                  }
                >
                  <Text className="text-orange-600 font-bold text-sm">
                    {t("details.you are doing great")}
                  </Text>
                  <Text className="text-orange-400 text-xs">
                    {t("details.Keep it up!")}
                  </Text>
                </View>
              </View>
            </View>
          )}

          {/* الأولوية */}
          <View className="mb-5">
            <Text
              className={`font-bold mb-2 ${accentText} ${
                language === "ar" ? "text-left" : "text-right"
              }`}
            >
              {t("details.change priority")}
            </Text>
            <View className="flex-row justify-between gap-1.5">
              {(
                [
                  { value: "none", label: t("priority.none") },
                  { value: "low", label: t("priority.low") },
                  { value: "medium", label: t("priority.medium") },
                  { value: "high", label: t("priority.high") },
                ] as { value: Priority; label: string }[]
              ).map((opt) => {
                const isSelected = item.priority === opt.value;
                return (
                  <TouchableOpacity
                    key={opt.value}
                    onPress={() =>
                      isHabit
                        ? updateHabit(item.id, { priority: opt.value })
                        : updateTask(item.id, { priority: opt.value })
                    }
                    className="flex-1 px-2 py-2.5 rounded-2xl items-center"
                    style={isSelected ? activeGlassPillStyle : glassFieldStyle}
                  >
                    <Text
                      numberOfLines={1}
                      className="text-xs font-bold"
                      style={
                        isSelected
                          ? { color: activePillTextColor }
                          : textColorStyle
                      }
                    >
                      {opt.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          {/* التاريخ والوقت مع ملخص القيمة الحالية */}
          <View className="flex-row gap-3 mb-5">
            <Pressable
              onPress={() => dateSheetRef.current?.present()}
              className="flex-1 gap-1.5 p-3.5 rounded-2xl items-center justify-center"
              style={glassFieldStyle}
            >
              <Calendar size={20} color={iconColor} />
              <Text className={`font-bold text-center text-sm ${accentText}`}>
                {t("details.date")}
              </Text>
              <Text
                numberOfLines={1}
                className="text-xs font-semibold"
                style={mutedTextStyle}
              >
                {dateSummary}
              </Text>
            </Pressable>

            <Pressable
              onPress={() => timeSheetRef.current?.present()}
              className="flex-1 gap-1.5 p-3.5 rounded-2xl items-center justify-center"
              style={glassFieldStyle}
            >
              <Clock size={20} color={iconColor} />
              <Text className={`font-bold text-center text-sm ${accentText}`}>
                {t("details.time")}
              </Text>
              <Text
                numberOfLines={1}
                className="text-xs font-semibold"
                style={mutedTextStyle}
              >
                {timeSummary || "—"}
              </Text>
            </Pressable>
          </View>

          {/* زر الحذف */}
          <TouchableOpacity
            onPress={() => setDeleteModalVisible(true)}
            className={`mt-auto p-4 rounded-2xl items-center justify-center ${
              isDarkMode ? "bg-red-600/30" : "bg-red-100"
            } ${language === "ar" ? "flex-row" : "flex-row-reverse"}`}
            style={{
              borderWidth: 1,
              borderColor: isDarkMode
                ? "rgba(248, 113, 113, 0.25)"
                : "rgba(239, 68, 68, 0.2)",
            }}
          >
            <Text
              className={`text-red-600 font-bold ${
                language === "ar" ? "mr-2" : "ml-2"
              }`}
            >
              {t("details.delete")}
            </Text>
            <Ionicons name="trash-outline" size={20} color="#EF4444" />
          </TouchableOpacity>
        </BottomSheetView>

        <ConfirmationModal
          isVisible={deleteModalVisible}
          title={t("details.delete")}
          description={t("details.delete confirmation")}
          onConfirm={handleDelete}
          onCancel={() => setDeleteModalVisible(false)}
        />

        <DateSheet
          type={isHabit ? "habit" : "task"}
          ref={dateSheetRef}
          initialDate={
            taskDueDate !== undefined
              ? new Date(taskDueDate)
              : taskReminderTime
                ? new Date(taskReminderTime)
                : new Date()
          }
          onSave={(date, repeatData) => {
            const fixedDate = new Date(date);
            if (isHabit) {
              const isoString = fixedDate.toISOString();
              updateHabit(item.id, {
                reminderTime: isoString,
                ...(repeatData
                  ? {
                      repeatType: repeatData.type,
                      repeatDays: repeatData.days,
                    }
                  : {}),
              });
            } else {
              updateTask(item.id, {
                dueDate: fixedDate.getTime(),
                reminderTime: fixedDate.toISOString(),
              });
            }
          }}
        />

        <TimeSheet
          ref={timeSheetRef}
          initialTimeValue={
            taskDueDate !== undefined
              ? new Date(taskDueDate).toLocaleTimeString("en-US", {
                  hour: "2-digit",
                  minute: "2-digit",
                  hour12: false,
                })
              : taskReminderTime
                ? new Date(taskReminderTime).toLocaleTimeString("en-US", {
                    hour: "2-digit",
                    minute: "2-digit",
                    hour12: false,
                  })
                : ""
          }
          onSave={(timeValue) => {
            const existingDate =
              taskDueDate !== undefined
                ? new Date(taskDueDate)
                : taskReminderTime
                  ? new Date(taskReminderTime)
                  : new Date();
            const nextDate = new Date(existingDate);
            if (timeValue) {
              const [hourText, minuteText] = timeValue.split(":");
              const hour = parseInt(hourText, 10);
              const minute = parseInt(minuteText, 10);
              if (!Number.isNaN(hour) && !Number.isNaN(minute)) {
                nextDate.setHours(hour, minute, 0, 0);
              }
            }
            if (isHabit) {
              const isoString = nextDate.toISOString();
              updateHabit(item.id, { reminderTime: isoString });
            } else {
              updateTask(item.id, {
                dueDate: nextDate.getTime(),
                reminderTime: nextDate.toISOString(),
              });
            }
          }}
        />
      </BottomSheetModal>
    );
  },
);

DetailsSheet.displayName = "DetailsSheet";
export default DetailsSheet;