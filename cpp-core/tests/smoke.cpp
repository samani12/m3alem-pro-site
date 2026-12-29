#include "m3alem/core.hpp"
#include <cassert>
int main() {
  const auto status = m3alem::Core::health();
  assert(status.ok);
  assert(m3alem::Core::valid_record_id("lead_123"));
  assert(!m3alem::Core::valid_record_id("../private"));
  assert(!m3alem::Core::valid_record_id(""));
}
