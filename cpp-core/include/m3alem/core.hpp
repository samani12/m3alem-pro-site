#pragma once
#include <string>
#include <string_view>
namespace m3alem {
struct HealthStatus { bool ok; std::string component; std::string detail; };
class Core final {
public:
  [[nodiscard]] static HealthStatus health();
  [[nodiscard]] static bool valid_record_id(std::string_view id) noexcept;
};
}
