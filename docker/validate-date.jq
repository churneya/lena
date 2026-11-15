if ($value | test("^[0-9]{4}-[0-9]{2}-[0-9]{2}$")) then
  ($value | split("-") | map(tonumber)) as [$year, $month, $day]
  | (($year % 4 == 0) and (($year % 100 != 0) or ($year % 400 == 0))) as $leap
  | [31, (if $leap then 29 else 28 end), 31, 30, 31, 30, 31, 31, 30, 31, 30, 31] as $months
  | $year >= 1 and $month >= 1 and $month <= 12 and $day >= 1 and $day <= ($months[$month - 1] // 0)
else
  false
end
