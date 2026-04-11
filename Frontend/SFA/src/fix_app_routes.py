import re

file_path = r'c:\MY DRIVE\SFA\SFA\Frontend\SFA\src\App.jsx'

with open(file_path, 'r', encoding='utf-8') as f:
    content = f.read()

# Pattern for the committee group
# We want to insert 'rules' after 'settings' but before 'running-locations'
# within the path='/committee' block.

pattern = r'(<Route path="/committee" element={<CommitteeMembersLayout />}>.*?)<Route path="settings" element={<SettingPage />} />(.*?<Route path="running-locations" element={<RunningLocations />} />)'
replacement = r'\1<Route path="settings" element={<SettingPage />} />\n            <Route path="rules" element={<TermsAndConditions />} />\2'

new_content = re.sub(pattern, replacement, content, flags=re.DOTALL)

if new_content != content:
    with open(file_path, 'w', encoding='utf-8') as f:
        f.write(new_content)
    print("Successfully updated App.jsx")
else:
    print("Could not find the pattern to update")
