import React, { useCallback, useMemo, useState, forwardRef } from "react";
import {
  View,
  Text as RNText,
  TouchableOpacity,
  Pressable,
} from "react-native";
import {
  CheckCircle2,
  Clock10,
  RefreshCw,
  Calendar,
} from "@/src/components/icons";
import {
  BottomSheetScrollView,
  BottomSheetBackdrop,
  BottomSheetTextInput,
  BottomSheetModal,
} from "@gorhom/bottom-sheet";
import { useAppStore } from "../store/useAppStore";
import { useModeTheme } from "@/src/theme";
import { useTranslation } from "react-i18next";
import DateSheet from "../components/DateSheet";
import TimeSheet from "../components/TimeSheet";

export const AddTaskSheet = forwardRef(
  (_props: any, ref: React.Ref<BottomSheetModal>) => {
    const [type, setType] = useState<"task" | "habit">("task");
    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [showDescription, setShowDescription] = useState(false);
    const [priority, setPriority] = useState<"low" | "medium" | "high" | "none">(
      "none",
    );

    const { t } = useTranslation();
    const dateSheetRef = React.useRef<BottomSheetModal>(null);
    const timeSheetRef = React.useRef<BottomSheetModal>(null);

    const [selectedDate, setSelectedDate] = useState<Date>(new Date());
    const [selectedTime, setSelectedTime] = useState<string>(
      new Date().toLocaleTimeString("en-US", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
      }),
    );
    const [repeatType, setRepeatType] = useState<
      "daily" | "weekly" | "custom" | undefined
    >();
    const [repeatDays, setRepeatDays] = useState<string[] | undefined>();

    const { addTask, addHabit, isDarkMode, language } = useAppStore();
    const { palette } = useModeTheme();

    const snapPoints = useMemo(() => ["50%", "88%"], []);

    const renderBackdrop = useCallback(
      (props: any) => (
        <BottomSheetBackdrop
          {...props}
          disappearsOnIndex={-1}
          appearsOnIndex={0}
          pressBehavior="close"
        />
      ),
      [],
    );

    const lightAccentColor =
      palette.accent && palette.accent !== "#0F172A"
        ? palette.accent
        : "#059669";

    const activeColor = isDarkMode ? palette.interactive : lightAccentColor;
    const onActiveDarkColor = palette.onInteractive || "#042F2E";

    const tabLabelColor = isDarkMode ? "#F8FAFC" : "#000000";
    const tabIconColor = isDarkMode ? "#F8FAFC" : "#000000";

    const glassFieldStyle = useMemo(
      () => ({
        backgroundColor: isDarkMode
          ? "rgba(255, 255, 255, 0.06)"
          : "rgba(255, 255, 255, 0.92)",
        borderWidth: 1,
        borderColor: isDarkMode
          ? "rgba(255, 255, 255, 0.14)"
          : "rgba(0, 0, 0, 0.12)",
        borderTopColor: isDarkMode
          ? "rgba(255, 255, 255, 0.24)"
          : "rgba(255, 255, 255, 1)",
      }),
      [isDarkMode],
    );

    const glassTrackStyle = useMemo(
      () => ({
        backgroundColor: isDarkMode
          ? "rgba(255, 255, 255, 0.05)"
          : "rgba(0, 0, 0, 0.06)",
        borderWidth: 1,
        borderColor: isDarkMode
          ? "rgba(255, 255, 255, 0.1)"
          : "rgba(0, 0, 0, 0.08)",
      }),
      [isDarkMode],
    );

    const activePillStyle = useMemo(
      () => ({
        backgroundColor: activeColor,
        borderWidth: 1,
        borderColor: isDarkMode
          ? "rgba(255, 255, 255, 0.22)"
          : "rgba(255, 255, 255, 0.35)",
      }),
      [activeColor, isDarkMode],
    );

    const textColorStyle = useMemo(
      () => ({
        color: isDarkMode ? "#F8FAFC" : "#000000",
      }),
      [isDarkMode],
    );

    const placeholderColor = isDarkMode
      ? "rgba(226, 232, 240, 0.65)"
      : "rgba(0, 0, 0, 0.65)";

    const iconColor = isDarkMode ? palette.accentText : "#000000";

    const resetForm = () => {
      setTitle("");
      setDescription("");
      setShowDescription(false);
      setPriority("none");
      setSelectedDate(new Date());
      setRepeatType(undefined);
      setRepeatDays(undefined);
      setSelectedTime(
        new Date().toLocaleTimeString("en-US", {
          hour: "2-digit",
          minute: "2-digit",
          hour12: true,
        }),
      );
    };

    const handleCreate = () => {
      if (!title.trim()) return;

      const combinedDate = new Date(selectedDate);
      if (selectedTime) {
        const [hourText, minuteText] = selectedTime.split(":");
        const hour = parseInt(hourText, 10);
        const minute = parseInt(minuteText, 10);
        if (!Number.isNaN(hour) && !Number.isNaN(minute)) {
          combinedDate.setHours(hour, minute, 0, 0);
        }
      }

      if (type === "task") {
        addTask({
          title: title.trim(),
          description: description.trim(),
          completed: false,
          priority,
          dueDate: combinedDate.getTime(),
          reminderTime: combinedDate.toISOString(),
        });
      } else {
        addHabit({
          title: title.trim(),
          description: description.trim(),
          streak: 0,
          priority,
          reminderTime: combinedDate.toISOString(),
          repeatType,
          repeatDays,
        });
      }

      resetForm();
      (ref as React.RefObject<BottomSheetModal>)?.current?.dismiss();
    };

    const formattedShortDate = selectedDate.toLocaleDateString(
      language === "ar" ? "ar-SA" : "en-US",
      {
        day: "numeric",
        month: "short",
      },
    );

    return (
      <>
        <BottomSheetModal
          ref={ref}
          index={0}
          snapPoints={snapPoints}
          enableDynamicSizing={false}
          enablePanDownToClose
          keyboardBehavior="extend"
          keyboardBlurBehavior="restore"
          android_keyboardInputMode="adjustResize"
          backdropComponent={renderBackdrop}
          backgroundStyle={{
            borderRadius: 36,
            backgroundColor: isDarkMode ? "#0B1918" : "#F4F8F7",
          }}
          handleIndicatorStyle={{
            backgroundColor: isDarkMode
              ? "rgba(255,255,255,0.25)"
              : "rgba(0,0,0,0.25)",
            width: 44,
          }}
        >
          <BottomSheetScrollView
            contentContainerStyle={{
              paddingHorizontal: 20,
              paddingTop: 8,
              paddingBottom: 24,
            }}
            keyboardShouldPersistTaps="handled"
          >
            {/* 1. مبدل مهمة / عادة */}
            <View
              className="flex-row p-1 rounded-2xl mb-4"
              style={glassTrackStyle}
            >
              <TouchableOpacity
                onPress={() => setType("task")}
                className="flex-1 py-2.5 gap-2 rounded-xl items-center justify-center flex-row"
                style={type === "task" ? activePillStyle : undefined}
              >
                <RNText
                  className="font-bold text-sm"
                  style={{
                    color:
                      type === "task" && isDarkMode
                        ? onActiveDarkColor
                        : tabLabelColor,
                  }}
                >
                  {t("add.task")}
                </RNText>
                <CheckCircle2
                  size={18}
                  color={
                    type === "task" && isDarkMode
                      ? onActiveDarkColor
                      : tabIconColor
                  }
                />
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => setType("habit")}
                className="flex-1 py-2.5 gap-2 rounded-xl items-center justify-center flex-row"
                style={type === "habit" ? activePillStyle : undefined}
              >
                <RNText
                  className="font-bold text-sm"
                  style={{
                    color:
                      type === "habit" && isDarkMode
                        ? onActiveDarkColor
                        : tabLabelColor,
                  }}
                >
                  {t("add.habit")}
                </RNText>
                <RefreshCw
                  size={18}
                  color={
                    type === "habit" && isDarkMode
                      ? onActiveDarkColor
                      : tabIconColor
                  }
                />
              </TouchableOpacity>
            </View>

            {/* 2. حقل العنوان */}
            <BottomSheetTextInput
              value={title}
              onChangeText={setTitle}
              placeholder={
                type === "task"
                  ? t("details.task title placeholder")
                  : t("details.habit title placeholder")
              }
              className="px-4 py-3.5 rounded-2xl font-bold text-base mb-3"
              style={[glassFieldStyle, textColorStyle]}
              placeholderTextColor={placeholderColor}
            />

            {/* 3. حقل الوصف أو زر إظهاره */}
            {showDescription || description.length > 0 ? (
              <BottomSheetTextInput
                value={description}
                onChangeText={setDescription}
                placeholder={
                  type === "task"
                    ? t("details.description task placeholder")
                    : t("details.description habit placeholder")
                }
                multiline
                className="px-4 py-3 rounded-2xl font-medium text-sm mb-3"
                style={[glassFieldStyle, textColorStyle]}
                placeholderTextColor={placeholderColor}
              />
            ) : (
              <TouchableOpacity
                onPress={() => setShowDescription(true)}
                className="w-full px-3.5 py-2 rounded-xl mb-3"
                style={glassFieldStyle}
              >
                <RNText
                  className="text-center text-xs font-bold"
                  style={textColorStyle}
                >
                  +{" "}
                  {type === "task"
                    ? t("details.description task")
                    : t("details.description habit")}
                </RNText>
              </TouchableOpacity>
            )}

            {/* 4. التاريخ والوقت */}
            <View className="flex-row gap-2.5 mb-3">
              <Pressable
                onPress={() => dateSheetRef.current?.present()}
                className="flex-1 flex-row items-center justify-center gap-2 py-3 px-3 rounded-2xl"
                style={glassFieldStyle}
              >
                <Calendar size={18} color={iconColor} />
                <RNText
                  numberOfLines={1}
                  className="font-bold text-xs"
                  style={textColorStyle}
                >
                  {formattedShortDate}
                </RNText>
              </Pressable>

              <Pressable
                onPress={() => timeSheetRef.current?.present()}
                className="flex-1 flex-row items-center justify-center gap-2 py-3 px-3 rounded-2xl"
                style={glassFieldStyle}
              >
                <Clock10 size={18} color={iconColor} />
                <RNText
                  numberOfLines={1}
                  className="font-bold text-xs"
                  style={textColorStyle}
                >
                  {selectedTime}
                </RNText>
              </Pressable>
            </View>

            {/* 5. الأولوية */}
            <View className="flex-row justify-between gap-1.5 mb-4">
              {[
                { value: "none", label: t("priority.none") },
                { value: "low", label: t("priority.low") },
                { value: "medium", label: t("priority.medium") },
                { value: "high", label: t("priority.high") },
              ].map((item) => {
                const isSelected = priority === item.value;
                return (
                  <TouchableOpacity
                    key={item.value}
                    onPress={() =>
                      setPriority(
                        item.value as "low" | "medium" | "high" | "none",
                      )
                    }
                    className="flex-1 py-2 rounded-xl items-center"
                    style={isSelected ? activePillStyle : glassFieldStyle}
                  >
                    <RNText
                      numberOfLines={1}
                      className="text-xs font-bold"
                      style={
                        isSelected ? { color: "#000000" } : textColorStyle
                      }
                    >
                      {item.label}
                    </RNText>
                  </TouchableOpacity>
                );
              })}
            </View>

            {/* 6. زر الإضافة */}
            <TouchableOpacity
              onPress={handleCreate}
              className="w-full py-3.5 rounded-2xl items-center"
              style={{ backgroundColor: activeColor, elevation: 4 }}
            >
              <RNText
                className="font-black text-base"
                style={{ color: "#000000" }}
              >
                {type === "task" ? t("add.add task") : t("add.add habit")}
              </RNText>
            </TouchableOpacity>
          </BottomSheetScrollView>
        </BottomSheetModal>

        <DateSheet
          ref={dateSheetRef}
          type={type}
          initialDate={selectedDate}
          onSave={(date, repeatData) => {
            setSelectedDate(new Date(date));
            if (repeatData) {
              setRepeatType(repeatData.type);
              setRepeatDays(repeatData.days);
            }
          }}
        />

        <TimeSheet
          ref={timeSheetRef}
          initialTimeValue={selectedTime}
          onSave={(timeValue) => {
            setSelectedTime(timeValue || selectedTime);
          }}
        />
      </>
    );
  },
);

AddTaskSheet.displayName = "AddTaskSheet";