#include "m3alem/core.hpp"
#include <algorithm>
#include <cctype>
namespace m3alem {
HealthStatus Core::health() { return {true, "m3alem-cpp-core", "ready"}; }
bool Core::valid_record_id(std::string_view id) noexcept {
  if (id.empty() || id.size() > 96) return false;
  return std::all_of(id.begin(), id.end(), [](unsigned char c) {
    return std::isalnum(c) || c == '-' || c == '_';
  });
}
}
